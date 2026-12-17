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
    interceptors: [
      // Abort upstream work when the caller disconnects.
      {
        onRequest: (config) => ({ ...config, signal: config.signal ?? request.signal }),
      },
    ],
  });

  // Error payloads pass through exactly as the API produced them.
  const problemResponse = (problem: unknown, message: string, status: number): NextResponse =>
    new NextResponse(JSON.stringify(problem ?? { error: message }), {
      status,
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });

  let result: Awaited<ReturnType<GeneratedApi.CommercePaymentsCurrencyModule["postCurrencyConvert"]>>;
  try {
    result = await new GeneratedApi.CommercePaymentsCurrencyModule(client)
      .postCurrencyConvert(body as GeneratedApi.CommercePaymentsConvertCurrencyInput);
  } catch (error) {
    // A validation throw with context 'response' is an upstream contract break:
    // the request was fine, the body was not. Blame the gateway, not the caller.
    const apiError = error as { status?: number; metadata?: { context?: string; problem?: unknown } };
    const status = apiError.metadata?.context === "response" ? 502 : (apiError.status ?? 500);
    return problemResponse(
      apiError.metadata?.problem,
      "Currency conversion is unavailable.",
      status >= 500 ? 502 : status,
    );
  }

  if (!result.ok) {
    // Only real upstream error statuses pass through; transport hiccups (0,
    // 2xx-but-unparseable) are gateway failures, never 200 error bodies.
    const status = result.error.status;
    if (status < 400 || status > 599) {
      return problemResponse(result.error.metadata?.problem, "Currency conversion is unavailable.", 502);
    }
    return problemResponse(result.error.metadata?.problem, result.error.message, status);
  }

  return NextResponse.json(result.data, { headers: { "cache-control": "no-store" } });
}
