import { getRequestAuthContext } from '@/auth';
import { createServerClient, GeneratedApi } from '@game-guild/client';
import { type NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function apiBaseUrl(): string {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080').replace(/\/$/, '');
}

/**
 * Browser-facing conversion proxy (issue #412 spec E): converts published prices
 * into the visitor's selected display currency through the platform FX seam so
 * price displays and checkout stay transparent about the original amount. The
 * caller's session token authorizes the upstream read; the conversion itself is
 * read-only and rate-limited upstream.
 */
export async function POST(request: NextRequest): Promise<Response> {
  const { token } = (await getRequestAuthContext()) as { token: string | null };
  if (!token) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const client = createServerClient({
    baseUrl: apiBaseUrl(),
    auth: { getAccessToken: () => Promise.resolve(token) },
  });

  try {
    const result = await new GeneratedApi.CommercePaymentsCurrencyModule(client)
      .postCurrencyConvert(body as GeneratedApi.CommercePaymentsConvertCurrencyInput);

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error.message, detail: result.error.detail },
        { status: result.error.status, headers: { 'cache-control': 'no-store' } },
      );
    }

    return NextResponse.json(result.data, { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    // The generated module throws a translated ApiError for request-schema mismatches.
    const status = (error as { status?: number }).status ?? 500;
    if (status >= 500) {
      return NextResponse.json({ error: 'Currency service unavailable.' }, { status: 502 });
    }
    return NextResponse.json({ error: (error as { message?: string }).message ?? 'Invalid conversion request.' }, { status });
  }
}
