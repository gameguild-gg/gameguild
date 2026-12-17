import { getRequestAuthContext } from "@/auth";
import { buildPermissionChangeQueryText, normalizePermissionWindowDays } from "@/lib/audit/permission-patterns";
import { createServerClient } from "@game-guild/client";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function apiBaseUrl(): string {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");
}

/**
 * Browser-facing permission-pattern dashboard proxy (issue #297). The caller's session
 * token authorizes both upstream reads server-side; the API keeps enforcing the audit
 * query authorization and data masking. Returns the DSL execution result (aggregates +
 * masked rows) and the tenant's open/acknowledged security alerts in one payload so the
 * console renders from a single authenticated fetch.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { token } = (await getRequestAuthContext()) as { token: string | null };
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const days = normalizePermissionWindowDays(
    Number(new URL(request.url).searchParams.get("days") ?? Number.NaN),
  );
  const queryText = buildPermissionChangeQueryText(days);
  const client = createServerClient({
    baseUrl: apiBaseUrl(),
    auth: { getAccessToken: () => Promise.resolve(token) },
  });

  const [queryResult, alertsResult] = await Promise.all([
    client.request<unknown>({
      method: "POST",
      path: "/v1/audit-queries/:execute",
      body: { queryText, skip: 0, take: 200 },
      cache: "no-store",
      signal: request.signal,
    }),
    client.request<unknown>({
      method: "GET",
      path: "/api/audit/security-events/alerts",
      params: { take: 50 },
      cache: "no-store",
      signal: request.signal,
    }),
  ]);

  if (!queryResult.ok) {
    return NextResponse.json(
      queryResult.error.metadata?.problem ?? { error: queryResult.error.message },
      { status: queryResult.error.status, headers: { "cache-control": "no-store" } },
    );
  }

  const queryPayload: unknown = queryResult.data;
  const alertsPayload: unknown = alertsResult.ok ? alertsResult.data : null;

  return NextResponse.json(
    {
      days,
      queryText,
      query: queryPayload,
      alerts: Array.isArray(alertsPayload) ? alertsPayload : [],
    },
    { headers: { "cache-control": "no-store" } },
  );
}
