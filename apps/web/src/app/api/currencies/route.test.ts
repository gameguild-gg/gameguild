import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getRequestAuthContext: vi.fn(),
  fetch: vi.fn(),
}));

vi.mock('@/auth', () => ({ getRequestAuthContext: mocks.getRequestAuthContext }));

import { GET } from './route';

function request(country?: string): NextRequest {
  return new NextRequest('http://localhost/api/currencies', {
    headers: country ? { 'cf-ipcountry': country } : {},
  });
}

describe('currency proxy', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mocks.fetch);
    vi.stubEnv('API_URL', 'http://localhost:8080');
    mocks.getRequestAuthContext.mockResolvedValue({ token: null, session: null });
    mocks.fetch.mockImplementation(async (input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/currencies/suggestion')) {
        return new Response(JSON.stringify({ suggestedCurrency: 'BRL', countryCode: 'BR' }), { status: 200 });
      }
      if (url.endsWith('/api/v1/currencies')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      throw new Error(`unexpected fetch: ${url}`);
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('serves the country suggestion to anonymous visitors and forwards CF-IPCountry', async () => {
    const payload = await (await GET(request('BR'))).json();

    expect(mocks.fetch).toHaveBeenCalledTimes(1);
    const [url, init] = mocks.fetch.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toBe('http://localhost:8080/api/v1/currencies/suggestion');
    expect(new Headers(init.headers).get('cf-ipcountry')).toBe('BR');
    expect(payload).toEqual({
      currencies: [],
      suggestion: { suggestedCurrency: 'BRL', countryCode: 'BR' },
    });
    // Anonymous callers never reach the tenant catalog.
    expect(mocks.fetch).toHaveBeenCalledTimes(1);
  });

  it('reports an unreadable tenant catalog as null so the client keeps its fallback', async () => {
    mocks.getRequestAuthContext.mockResolvedValue({ token: 'user-token', session: { user: { id: 'user-1' } } });
    mocks.fetch.mockImplementation(async (input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/currencies/suggestion')) {
        return new Response(JSON.stringify(null), { status: 200 });
      }
      return new Response(JSON.stringify({ error: 'upstream' }), { status: 503 });
    });

    const payload = await (await GET(request('BR'))).json();

    expect(payload.currencies).toBeNull();
  });

  it('reports an empty tenant catalog as an empty array, not a failed catalog', async () => {
    mocks.getRequestAuthContext.mockResolvedValue({ token: 'user-token', session: { user: { id: 'user-1' } } });

    const payload = await (await GET(request('BR'))).json();

    expect(payload.currencies).toEqual([]);
  });
});
