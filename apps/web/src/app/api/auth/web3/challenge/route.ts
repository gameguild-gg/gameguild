import { verifyTurnstileToken } from "@/lib/antibot/turnstile";
import { forwardedIpHeaders } from "@/lib/server/forwarded-headers";
import { createClient } from "@game-guild/client";
import { NextResponse } from "next/server";

const WEB3_CHALLENGE_PATH = "/v1/auth/web3/challenge";

/**
 * POST /api/auth/web3/challenge — same-origin proxy for the backend SIWE
 * challenge endpoint.
 *
 * The wallet signs in the browser (personal_sign), so the challenge must be
 * fetchable from the page origin. Proxying keeps the API host private and
 * avoids CORS on the anonymous backend endpoint; validation and rate limiting
 * remain the backend's responsibility.
 */
export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const payload = (body ?? {}) as { walletAddress?: unknown; chainId?: unknown; turnstileToken?: unknown };
  const walletAddress =
    typeof payload.walletAddress === "string" ? payload.walletAddress.trim() : "";
  if (!/^0x[0-9a-fA-F]{40}$/.test(walletAddress)) {
    return NextResponse.json({ error: "invalid_wallet_address" }, { status: 400 });
  }
  const chainId =
    typeof payload.chainId === "string" && payload.chainId.trim().length > 0
      ? payload.chainId.trim()
      : "1";

  // Anti-bot gate for this public write surface: verify before proxying. The
  // token is consumed here and never included in the forwarded body below;
  // validation and rate limiting remain the backend's responsibility.
  const verification = await verifyTurnstileToken(
    typeof payload.turnstileToken === "string" ? payload.turnstileToken : undefined,
  );
  if (!verification.success) {
    return NextResponse.json({ error: "bot-check-failed" }, { status: 403 });
  }

  const apiUrl = (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8080"
  ).replace(/\/$/, "");

  const result = await createClient({ baseUrl: apiUrl }).request<{
    challenge?: unknown;
    nonce?: unknown;
    expiresAt?: unknown;
  } | null>({
    method: "POST",
    path: WEB3_CHALLENGE_PATH,
    headers: await forwardedIpHeaders(),
    body: { walletAddress, chainId },
    cache: "no-store",
  });

  if (!result.ok) {
    if (result.error.code === "NETWORK_ERROR") {
      return NextResponse.json({ error: "auth_service_unavailable" }, { status: 503 });
    }
    return NextResponse.json(
      { error: "challenge_failed", message: safeMessage(result.error.metadata?.problem) },
      { status: result.error.status >= 500 ? 502 : result.error.status },
    );
  }

  const data = result.data;
  if (!data || typeof data.challenge !== "string" || typeof data.nonce !== "string") {
    return NextResponse.json({ error: "invalid_challenge_response" }, { status: 502 });
  }

  return NextResponse.json(
    {
      challenge: data.challenge,
      nonce: data.nonce,
      ...(typeof data.expiresAt === "string" ? { expiresAt: data.expiresAt } : {}),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

function safeMessage(problem: unknown): string | undefined {
  if (typeof problem !== "object" || problem === null) return undefined;
  const data = problem as { message?: unknown; detail?: unknown; title?: unknown };
  const message = data.message ?? data.detail ?? data.title;
  return typeof message === "string" ? message : undefined;
}
