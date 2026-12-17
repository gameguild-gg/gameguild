import { getRequestAuthContext } from '@/auth';
import { createServerClient } from '@game-guild/client';
import { type NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function apiBaseUrl(): string {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080').replace(/\/$/, '');
}

/**
 * Browser-facing currency surface (issue #412 spec E). One authenticated fetch
 * returns the tenant's enabled currencies (selector list) and the
 * GDPR-minimized location-based suggestion. Anonymous callers keep the
 * suggestion — it consumes only the edge-proxy country code — and receive an
 * empty enabled list, which the client replaces with its static fallback.
 *
 * `currencies: null` means an authenticated caller's tenant catalog could not
 * be read; an empty array is a real answer (the tenant enables no currencies).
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

  // Semantics from develop's #1588: `currencies: null` means an authenticated
  // caller's tenant catalog could not be read; an empty array is a real answer.
  const [suggestionResult, currenciesResult] = await Promise.all([
    client.request<unknown>({
      method: 'GET',
      path: '/api/v1/currencies/suggestion',
      ...(country ? { headers: { 'cf-ipcountry': country } } : {}),
      cache: 'no-store',
      signal: request.signal,
    }).catch(() => null),
    token
      ? client.request<unknown>({
          method: 'GET',
          path: '/api/v1/currencies',
          cache: 'no-store',
          signal: request.signal,
        }).catch(() => null)
      : Promise.resolve(null),
  ]);

  const suggestion: unknown = suggestionResult?.ok ? suggestionResult.data : null;
  const currencies: unknown = currenciesResult?.ok ? currenciesResult.data : token ? null : [];

  return NextResponse.json(
    { currencies, suggestion },
    { headers: { 'cache-control': 'no-store' } },
  );
}
