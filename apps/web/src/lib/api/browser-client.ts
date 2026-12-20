import { createClient } from '@game-guild/client';

/**
 * Browser client for the app's own same-origin `/api` routes (BFF hop).
 *
 * Browser code never holds the API bearer token, so it talks to the Next route
 * handlers, which own the upstream call through the generated client. This keeps
 * every request — including the browser → BFF hop — on the generated transport
 * instead of hand-written `fetch`.
 */
export function createBrowserApiClient() {
  return createClient({ baseUrl: process.env.NEXT_PUBLIC_APP_URL ?? '' });
}
