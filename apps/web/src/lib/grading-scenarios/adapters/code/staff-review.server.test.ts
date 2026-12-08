// @vitest-environment node
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setCodeStaffReview } from './staff-review.server';
import { createCodeManifest } from './storage.server';

const auth = vi.hoisted(() => ({ access: vi.fn(), session: vi.fn(), token: vi.fn() }));
vi.mock('@/auth', () => ({ getSession: auth.session, getToken: auth.token }));
vi.mock('../../access.server', () => ({ getGradingScenarioLabAccess: auth.access }));
afterEach(() => vi.unstubAllGlobals());
beforeEach(() => vi.resetAllMocks());

function fixture() {
  const manifest = createCodeManifest(['function'], 'http://localhost:8080', 'http://localhost:3000');
  manifest.environment.tenantId = randomUUID();
  manifest.resources.courseId = randomUUID();
  manifest.resources.staffReviewGrant = true;
  manifest.personas.instructor.userId = randomUUID();
  manifest.personas.staffReviewer.userId = randomUUID();
  const actorId = randomUUID();
  auth.access.mockResolvedValue({ allowed: true, webBaseUrl: manifest.environment.webBaseUrl });
  auth.session.mockResolvedValue({ user: { id: actorId } });
  auth.token.mockResolvedValue('private-current-operator-token');
  const fetch = vi.fn<typeof globalThis.fetch>(); vi.stubGlobal('fetch', fetch);
  return { manifest, actorId, fetch };
}
function response(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('Code lab staff permission transport', () => {
  it('uses only the existing exact scoped grant/revoke with the current server-side operator', async () => {
    const { manifest, actorId, fetch } = fixture();
    fetch.mockResolvedValueOnce(response({ permissionId: randomUUID() })).mockResolvedValueOnce(response({ success: true }));
    await setCodeStaffReview(manifest, true);
    await setCodeStaffReview(manifest, false);
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      'http://localhost:8080/api/v1/authorization/tenants/grant',
      'http://localhost:8080/api/v1/authorization/tenants/revoke',
    ]);
    for (const [index, [, init]] of fetch.mock.calls.entries()) {
      expect(init).toMatchObject({ method: 'POST', redirect: 'error', cache: 'no-store',
        headers: { Authorization: 'Bearer private-current-operator-token', 'X-Tenant-Id': manifest.environment.tenantId, 'Content-Type': 'application/json' } });
      expect(init?.signal).toBeInstanceOf(AbortSignal);
      expect(JSON.parse(String(init?.body))).toEqual({
        tenantId: { value: manifest.environment.tenantId }, userId: manifest.personas.staffReviewer.userId,
        permissions: [`Program.${manifest.resources.courseId}.Review`],
        [index === 0 ? 'grantedBy' : 'revokedBy']: actorId, reason: `Code lab ${manifest.marker}: review-only Member.`,
      });
    }
    expect(JSON.stringify(manifest)).not.toContain('private-current-operator-token');
    expect(auth.access).toHaveBeenCalledTimes(2);
    expect(auth.token).toHaveBeenCalledTimes(2);
  });
  it('rejects denied/local-origin mismatch or missing current operator credentials before a request', async () => {
    for (const fault of ['denied', 'host', 'token', 'actor', 'scope', 'remote-api', 'owner', 'enrollment'] as const) {
      const { manifest, fetch } = fixture();
      if (fault === 'denied') auth.access.mockResolvedValue({ allowed: false, webBaseUrl: null });
      if (fault === 'host') auth.access.mockResolvedValue({ allowed: true, webBaseUrl: 'http://localhost:3001' });
      if (fault === 'token') auth.token.mockResolvedValue(null);
      if (fault === 'actor') auth.session.mockResolvedValue({ user: { id: 'not-a-user-id' } });
      if (fault === 'scope') manifest.resources.staffReviewGrant = false;
      if (fault === 'remote-api') manifest.environment.apiBaseUrl = 'https://example.com';
      if (fault === 'owner') manifest.personas.staffReviewer.userId = manifest.personas.instructor.userId;
      if (fault === 'enrollment') manifest.personas.staffReviewer.enrollmentId = randomUUID();
      await expect(setCodeStaffReview(manifest, true)).rejects.toThrow();
      expect(fetch).not.toHaveBeenCalled();
    }
  });
  it('reports failed or malformed receipts without raw response bodies, tokens or fallback writes', async () => {
    for (const enabled of [true, false]) for (const status of [400, 401, 403, 409, 429, 500]) {
      const { manifest, fetch } = fixture(); fetch.mockResolvedValue(response({ detail: 'private-response-body' }, status));
      await expect(setCodeStaffReview(manifest, enabled)).rejects.toThrow(`HTTP ${status}`);
      expect(fetch).toHaveBeenCalledOnce();
      expect(manifest.resources.staffReviewGrant).toBe(true);
    }
    for (const enabled of [true, false]) for (const body of [null, {}, { success: false }, { permissionId: 'invalid' }]) {
      const { manifest, fetch } = fixture(); fetch.mockResolvedValue(response(body));
      await expect(setCodeStaffReview(manifest, enabled)).rejects.toThrow();
      expect(fetch).toHaveBeenCalledOnce();
    }
  });
  it('never exposes invalid-JSON receipt content through the lab diagnostic', async () => {
    for (const enabled of [true, false]) {
      const { manifest, fetch } = fixture();
      fetch.mockResolvedValue(new Response('private-receipt-text', { status: 200 }));
      await expect(setCodeStaffReview(manifest, enabled)).rejects.toThrow('The staff permission mutation returned an invalid receipt.');
      expect(fetch).toHaveBeenCalledOnce();
    }
  });
});
