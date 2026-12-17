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

/** Error payloads pass through exactly as the API produced them. */
function problemResponse(problem: unknown, message: string, status: number): NextResponse {
  // Preserve the upstream ProblemDetails object (title, detail, errors, …)
  // verbatim so consumers keep the same body shape as before the migration.
  return new NextResponse(JSON.stringify(problem ?? { error: message }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export async function GET(request: Request): Promise<Response> {
  const token = await getToken();
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const client = createServerClient({
    baseUrl: apiBaseUrl(),
    auth: { getAccessToken: () => Promise.resolve(token) },
    interceptors: [
      // Abort upstream work when the caller disconnects.
      {
        onRequest: (config) => ({ ...config, signal: config.signal ?? request.signal }),
      },
    ],
  });
  let result: Awaited<ReturnType<GeneratedApi.AuthModule["getAuthSessionState"]>>;
  try {
    result = await new GeneratedApi.AuthModule(client).getAuthSessionState();
  } catch (error) {
    // Response-validation failures are upstream contract breaks, not caller errors.
    const apiError = error as { status?: number; metadata?: { context?: string } };
    const status = apiError.metadata?.context === "response" ? 502 : (apiError.status ?? 502);
    return problemResponse(
      (error as { metadata?: { problem?: unknown } }).metadata?.problem,
      "Session state is unavailable.",
      status >= 400 && status <= 599 ? status : 502,
    );
  }

  if (!result.ok) {
    // Only real upstream error statuses pass through; transport hiccups (0,
    // 2xx-but-unparseable) are gateway failures, never 200 error bodies.
    const status = result.error.status;
    if (status < 400 || status > 599) {
      return problemResponse(
        result.error.metadata?.problem,
        "Session state is unavailable.",
        502,
      );
    }
    return problemResponse(result.error.metadata?.problem, result.error.message, status);
  }

  return NextResponse.json(result.data, { headers: { "cache-control": "no-store" } });
}
