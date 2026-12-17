import { createClient } from "@game-guild/client";

const DEFAULT_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

/**
 * Request a sign-in email directly from the public API so the API can apply
 * its normal request-IP protections. The response body is deliberately
 * discarded: development preview tokens must never enter the browser flow.
 */
export async function requestMagicLink(
  email: string,
  apiUrl = DEFAULT_API_URL,
  redirectTo = "/",
  locale = "en-US",
): Promise<boolean> {
  const result = await createClient({ baseUrl: apiUrl.replace(/\/+$/, "") }).request<unknown>({
    method: "POST",
    path: "/v1/auth/magic-link:request",
    body: { email: email.trim(), redirectTo, locale },
    credentials: "omit",
    cache: "no-store",
  });

  if (!result.ok && (result.error.code === "NETWORK_ERROR" || result.error.code === "TIMEOUT")) {
    throw result.error.cause instanceof Error ? result.error.cause : new Error(result.error.message);
  }

  return result.ok;
}
