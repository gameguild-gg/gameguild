import { getRequestAuthContext } from "@/auth";
import { createServerClient } from "@game-guild/client";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function apiBaseUrl(): string {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");
}

/**
 * Browser-facing audit replay capture proxy (issue #169). The caller's session token
 * authorizes the capture server-side; the API enforces the system-administrator guard,
 * durable access audit, bounded selection and the integrity digest. The original snapshot
 * bytes and digest header pass through unmodified so the client replay core can verify
 * them before building any timeline.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { token, tenantId } = (await getRequestAuthContext()) as { token: string | null; tenantId: string | null };
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const parameters = new URL(request.url).searchParams;
  const start = parameters.get("start")?.trim();
  const end = parameters.get("end")?.trim();
  if (!start || !end) {
    return NextResponse.json({ error: "start and end are required ISO-8601 UTC timestamps." }, { status: 400 });
  }

  const client = createServerClient({
    baseUrl: apiBaseUrl(),
    auth: { getAccessToken: () => Promise.resolve(token) },
  });
  const result = await client.requestRaw<string>({
    method: "GET",
    path: "/v1/admin/audit-logs/replay/snapshots",
    params: { start, end },
    responseType: "text",
    cache: "no-store",
    signal: request.signal,
  });

  if (!result.ok) {
    return NextResponse.json(
      result.error.metadata?.problem ?? { error: result.error.message },
      { status: result.error.status, headers: { "cache-control": "no-store" } },
    );
  }

  const sha256 = result.data.headers.get("X-Audit-Snapshot-SHA256");
  const json = result.data.data;
  if (!sha256) {
    return NextResponse.json({ error: "Capture returned no integrity digest." }, { status: 502 });
  }
  // The session's tenant is the authorized scope the client core verifies the snapshot against.
  return NextResponse.json({ json, sha256, tenantId }, { headers: { "cache-control": "no-store" } });
}
