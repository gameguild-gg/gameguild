// @vitest-environment node
import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkCodeBrowserAssets, connectCodePersona } from './api.server';
import { createCodeManifest } from './storage.server';
import { CODING_TOOLCHAIN } from '@game-guild/coding/contracts';

afterEach(() => { vi.unstubAllGlobals(); });
function setup() {
  const manifest = createCodeManifest(['function'], 'http://localhost:8080', 'http://localhost:3000');
  const identity = { accessToken: `header.${Buffer.from(JSON.stringify({ role: 'Member' })).toString('base64url')}.signature`, userId: randomUUID(), tenantId: randomUUID() };
  const fetch = vi.fn<typeof globalThis.fetch>(); vi.stubGlobal('fetch', fetch);
  return { manifest, identity, fetch };
}
function response(value: unknown, status = 200) { return new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } }); }

describe('Code scenario real-auth transport boundary', () => {
  it('authenticates a Member and carries token and tenant only in server memory', async () => {
    const { manifest, identity, fetch } = setup();
    fetch.mockResolvedValueOnce(response(identity)).mockResolvedValueOnce(response({ id: 'resource' }));
    const api = await connectCodePersona(manifest, 'instructor', true);
    await api.request('GET', '/v1/courses');
    expect(fetch.mock.calls[1]?.[1]).toMatchObject({ redirect: 'error', cache: 'no-store', headers: { Authorization: `Bearer ${identity.accessToken}`, 'X-Tenant-Id': identity.tenantId } });
    expect(JSON.stringify(manifest)).not.toContain(identity.accessToken);
    expect(manifest.personas.instructor.userId).toBe(identity.userId);
  });
  it('only signs up new owned personas after explicit 401, never after infrastructure/authorization failure', async () => {
    for (const status of [403, 429, 500]) {
      const { manifest, fetch } = setup(); fetch.mockResolvedValue(response({}, status));
      await expect(connectCodePersona(manifest, 'learnerA', true)).rejects.toThrow(`HTTP ${status}`);
      expect(fetch).toHaveBeenCalledOnce();
    }
    const { manifest, identity, fetch } = setup();
    fetch.mockResolvedValueOnce(response({}, 401)).mockResolvedValueOnce(response({}, 201)).mockResolvedValueOnce(response(identity));
    await connectCodePersona(manifest, 'learnerA', true);
    expect(fetch.mock.calls.map(([url]) => String(url))).toEqual(['http://localhost:8080/v1/auth/sign-in', 'http://localhost:8080/v1/auth/sign-up', 'http://localhost:8080/v1/auth/sign-in']);
  });
  it('does not create accounts while verifying/resetting or replace a recorded account', async () => {
    for (const recorded of [false, true]) {
      const { manifest, fetch } = setup();
      if (recorded) manifest.personas.learnerA.userId = randomUUID();
      fetch.mockResolvedValue(response({}, 401));
      await expect(connectCodePersona(manifest, 'learnerA', recorded)).rejects.toThrow('HTTP 401');
      expect(fetch).toHaveBeenCalledOnce();
    }
  });
  it('rejects administrative roles, unexpected actor/tenant and additional auth challenges', async () => {
    for (const change of [
      { accessToken: `h.${Buffer.from(JSON.stringify({ roles: ['Member', 'SystemAdmin'] })).toString('base64url')}.s` },
      { accessToken: `h.${Buffer.from(JSON.stringify({ role: 'Guest' })).toString('base64url')}.s` },
      { requiresMfa: true }, { requiresStepUp: true },
    ]) {
      const { manifest, identity, fetch } = setup(); fetch.mockResolvedValue(response({ ...identity, ...change }));
      await expect(connectCodePersona(manifest, 'instructor', true)).rejects.toThrow();
    }
    for (const field of ['tenant', 'actor']) {
      const { manifest, identity, fetch } = setup();
      if (field === 'tenant') manifest.environment.tenantId = randomUUID();
      else manifest.personas.instructor.userId = randomUUID();
      fetch.mockResolvedValue(response(identity));
      await expect(connectCodePersona(manifest, 'instructor', false)).rejects.toThrow(/actor\/tenant/);
    }
  });
  it('requires the frozen browser artifact identity and never follows an asset redirect', async () => {
    const { fetch } = setup();
    const metadata = { schemaVersion: 2, artifactVersion: CODING_TOOLCHAIN.version, runtimeAbi: CODING_TOOLCHAIN.runtimeAbi, toolchainLockHash: CODING_TOOLCHAIN.artifactDigest.slice(7), buildReceiptHash: 'a'.repeat(64), buildFingerprint: 'b'.repeat(64) };
    fetch.mockResolvedValueOnce(response(metadata));
    await checkCodeBrowserAssets('http://localhost:3000');
    expect(fetch.mock.calls[0]?.[1]).toMatchObject({ redirect: 'error', cache: 'no-store' });
    fetch.mockResolvedValueOnce(response({ ...metadata, runtimeAbi: 'different' }));
    await expect(checkCodeBrowserAssets('http://localhost:3000')).rejects.toThrow();
  });
});
