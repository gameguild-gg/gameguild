import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getRequestAuthContext: vi.fn(), fetch: vi.fn() }));
vi.mock('@/auth', () => ({ getRequestAuthContext: mocks.getRequestAuthContext }));

import { POST } from './route';

function convertRequest(body: unknown): NextRequest {
  return new NextRequest('http://localhost/api/currency/convert', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('currency convert proxy', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mocks.fetch);
    vi.stubEnv('API_URL', 'http://localhost:8080');
    mocks.getRequestAuthContext.mockResolvedValue({ token: 'session-token', tenantId: null });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('returns the converted batch from the typed client', async () => {
    mocks.fetch.mockResolvedValue(
      new Response(
        JSON.stringify({
          targetCurrency: 'EUR',
          items: [{ sourceAmount: 10, sourceCurrency: 'USD', convertedAmount: 9.25, isIdentity: false }],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );

    const response = await POST(convertRequest({ targetCurrency: 'EUR', items: [{ amount: 10, currency: 'USD' }] }));

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    await expect(response.json()).resolves.toMatchObject({ items: [{ convertedAmount: 9.25 }] });
    const [url] = mocks.fetch.mock.calls[0];
    expect(String(url)).toBe('http://localhost:8080/api/v1/currency/convert');
  });

  it('rejects unauthenticated callers before any upstream call', async () => {
    mocks.getRequestAuthContext.mockResolvedValue({ token: null, tenantId: null });

    const response = await POST(convertRequest({ targetCurrency: 'EUR', items: [] }));

    expect(response.status).toBe(401);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('rejects a malformed JSON body with 400', async () => {
    const response = await POST(convertRequest('{not json'));

    expect(response.status).toBe(400);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('passes upstream conversion failures through with their status', async () => {
    mocks.fetch.mockResolvedValue(new Response(JSON.stringify({ detail: 'unknown currency' }), { status: 422, headers: { 'content-type': 'application/json' } }));

    const response = await POST(convertRequest({ targetCurrency: 'XXX', items: [] }));

    expect(response.status).toBe(422);
  });
});
