import { getToken } from "@/auth";
import { createServerClient, GeneratedApi } from "@game-guild/client";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function apiBaseUrl(): string {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");
}

/**
 * Browser-facing session-state proxy (issue #221). The caller's session token
 * authenticates the upstream request; the API answers with the caller's own session
 * validity, expiry, token version, active-session count and MFA enrollment state.
 * Goes through the generated client so the response is contract-validated.
 */
export async function GET(): Promise<Response> {
  const token = await getToken();
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const client = createServerClient({
    baseUrl: apiBaseUrl(),
    auth: { getAccessToken: () => Promise.resolve(token) },
  });
  const result = await new GeneratedApi.AuthModule(client).getAuthSessionState();

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error.message, detail: result.error.detail },
      { status: result.error.status, headers: { "cache-control": "no-store" } },
    );
  }

  return NextResponse.json(result.data, { headers: { "cache-control": "no-store" } });
}
