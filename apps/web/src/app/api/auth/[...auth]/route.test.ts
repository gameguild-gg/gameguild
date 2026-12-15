import { describe, expect, it, vi } from 'vitest';

const upstreamGet = vi.hoisted(() => vi.fn());
vi.mock('@/auth', () => ({ handlers: { GET: upstreamGet, POST: vi.fn() } }));

import { GET } from './route';

const origin = 'http://localhost:4315';
const discordSignIn = '/api/auth/signin/discord';

describe('browser Discord sign-in initiation', () => {
  it('returns a localized error and keeps the intended destination when the provider is unavailable', async () => {
    upstreamGet.mockResolvedValueOnce(Response.json({ error: 'ProviderNotFound' }, { status: 400 }));
    const url = new URL(discordSignIn, origin);
    url.searchParams.set('locale', 'pt-BR');
    url.searchParams.set('redirectTo', '/pt-BR/courses?tab=all#results');

    const response = await GET(new Request(url, { headers: { accept: 'text/html' } }));

    expect(response.status).toBe(303);
    const location = new URL(response.headers.get('location')!);
    expect(location.pathname).toBe('/pt-BR/sign-in');
    expect(location.searchParams.get('error')).toBe('provider_unavailable');
    expect(location.searchParams.get('redirectTo')).toBe('/courses?tab=all#results');
  });

  it('keeps the upstream response for a successful OAuth handoff or a JSON caller', async () => {
    const redirect = Response.redirect('https://discord.com/oauth2/authorize', 302);
    upstreamGet.mockResolvedValueOnce(redirect);
    expect(await GET(new Request(origin + discordSignIn, { headers: { accept: 'text/html' } }))).toBe(redirect);

    const error = Response.json({ error: 'ProviderNotFound' }, { status: 400 });
    upstreamGet.mockResolvedValueOnce(error);
    expect(await GET(new Request(origin + discordSignIn, { headers: { accept: 'application/json' } }))).toBe(error);
  });
});
