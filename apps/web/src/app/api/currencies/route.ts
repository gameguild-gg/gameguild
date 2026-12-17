import { getRequestAuthContext } from '@/auth';
import { createServerClient } from '@game-guild/client';
import { type NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function apiBaseUrl(): string {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080').replace(/\/$/, '');
}

/**
 * Browser-facing currency surface (issue #412 spec E). One authenticated fetch
 * returns the tenant's enabled currencies (selector list) and the GDPR-minimized
 * location-based suggestion. Anonymous callers keep the suggestion — it consumes
 * only the edge-proxy country code — and receive an empty enabled list, which the
 * client replaces with its static fallback.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { token } = (await getRequestAuthContext()) as { token: string | null };

  // Edge proxies deliver the caller's country code; forward it so the API never
  // sees (or stores) an IP address for currency suggestion.
  const country =
    request.headers.get('cf-ipcountry') ??
    request.headers.get('x-country-code') ??
    request.headers.get('x-vercel-ip-country') ??
    '';
  const client = createServerClient({
    baseUrl: apiBaseUrl(),
    ...(token ? { auth: { getAccessToken: () => Promise.resolve(token) } } : {}),
  });

  const [suggestionResult, currenciesResult] = await Promise.all([
    client.request<unknown>({
      method: 'GET',
      path: '/api/v1/currencies/suggestion',
      ...(country ? { headers: { 'cf-ipcountry': country } } : {}),
      cache: 'no-store',
      signal: request.signal,
    }),
    token
      ? client.request<unknown>({
          method: 'GET',
          path: '/api/v1/currencies',
          cache: 'no-store',
          signal: request.signal,
        })
      : Promise.resolve(null),
  ]);

  return NextResponse.json(
    {
      currencies: currenciesResult?.ok ? currenciesResult.data : [],
      suggestion: suggestionResult.ok ? suggestionResult.data : null,
    },
    { headers: { 'cache-control': 'no-store' } },
  );
}
