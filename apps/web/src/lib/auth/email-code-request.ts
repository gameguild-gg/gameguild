import { createClient } from "@game-guild/client";

const DEFAULT_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

/**
 * Request a one-time email sign-in code directly from the public API so the
 * API can apply its normal request-IP protections. The response body is
 * deliberately discarded: the generic confirmation must be the only signal.
 */
export async function requestEmailCode(
  email: string,
  apiUrl = DEFAULT_API_URL,
): Promise<boolean> {
  const result = await createClient({ baseUrl: apiUrl.replace(/\/+$/, "") }).request<unknown>({
    method: "POST",
    path: "/v1/auth/email-code:request",
    body: { email: email.trim() },
    credentials: "omit",
    cache: "no-store",
  });

  if (!result.ok && (result.error.code === "NETWORK_ERROR" || result.error.code === "TIMEOUT")) {
    throw result.error.cause instanceof Error ? result.error.cause : new Error(result.error.message);
  }

  return result.ok;
}
