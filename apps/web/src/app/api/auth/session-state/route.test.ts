import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getToken: vi.fn(), fetch: vi.fn() }));
vi.mock('@/auth', () => ({ getToken: mocks.getToken }));

import { GET } from './route';

const sessionState = {
  userId: '0f1e2d3c-4b5a-4978-8695-a4b3c2d1e0f9',
  sessionValid: true,
  sessionExpiresAtUtc: '2027-01-01T00:00:00Z',
  tokenVersion: 3,
  activeSessionCount: 2,
  mfaEnrolled: false,
};

describe('session-state proxy', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mocks.fetch);
    vi.stubEnv('API_URL', 'http://localhost:8080');
    mocks.getToken.mockResolvedValue('session-token');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('returns the session state fetched with the caller token', async () => {
    mocks.fetch.mockResolvedValue(new Response(JSON.stringify(sessionState), { status: 200, headers: { 'content-type': 'application/json' } }));

    const response = await GET(new NextRequest('http://localhost/api/auth/session-state'));

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    await expect(response.json()).resolves.toEqual(sessionState);

    const [url, init] = mocks.fetch.mock.calls[0];
    expect(String(url)).toBe('http://localhost:8080/v1/auth/session-state');
    expect((init.headers as Headers).get('authorization')).toBe('Bearer session-token');
  });

  it('rejects unauthenticated callers before any upstream call', async () => {
    mocks.getToken.mockResolvedValue(null);

    const response = await GET(new NextRequest('http://localhost/api/auth/session-state'));

    expect(response.status).toBe(401);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('passes upstream failures through with their status', async () => {
    mocks.fetch.mockResolvedValue(new Response(JSON.stringify({ detail: 'stale token' }), { status: 401, headers: { 'content-type': 'application/json' } }));

    const response = await GET(new NextRequest('http://localhost/api/auth/session-state'));

    expect(response.status).toBe(401);
  });
});
