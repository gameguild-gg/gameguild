import 'server-only';

import { CODING_TOOLCHAIN } from '@game-guild/coding/contracts';
import { localOrigin, object, text, type CodeManifest, type CodePersonaKey } from './contracts';
import type { CodeScenarioApi } from './ports';

export class CodeScenarioHttpError extends Error {
  constructor(readonly status: number, method: string, path: string) {
    super(`Code scenario API ${method} ${path}: HTTP ${status}.`);
  }
}
function api(base: string, token?: string, tenantId?: string): CodeScenarioApi {
  const origin = localOrigin(base);
  return {
    async request(method, path, body) {
      if (!path.startsWith('/') || path.startsWith('//')) throw new TypeError('Invalid Code API path.');
      const response = await fetch(`${origin}${path}`, {
        method, redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(path.endsWith('/submit') ? 330_000 : 30_000),
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(tenantId ? { 'X-Tenant-Id': tenantId } : {}), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      if (!response.ok) throw new CodeScenarioHttpError(response.status, method, path);
      if (response.status === 204 || response.headers.get('content-length') === '0') return null;
      const value: unknown = await response.json();
      return value;
    },
  };
}

export async function connectCodePersona(manifest: CodeManifest, key: CodePersonaKey, create: boolean, scope: 'course' | 'access-tenant' = 'course'): Promise<CodeScenarioApi> {
  const persona = manifest.personas[key];
  const access = scope === 'access-tenant';
  const expectedTenant = access ? manifest.resources.accessTenantId : manifest.environment.tenantId;
  if (access && (create || !persona.userId || (key !== 'instructor' && key !== 'learnerA') ||
      !expectedTenant || !manifest.environment.tenantId || expectedTenant === manifest.environment.tenantId)) {
    throw new Error('A recorded independent access-tenant identity is required.');
  }
  const anonymous = api(manifest.environment.apiBaseUrl);
  const credentials = { email: persona.email, password: persona.password, ...(expectedTenant ? { tenantId: expectedTenant } : {}) };
  let identity: Record<string, unknown>;
  try { identity = object(await anonymous.request('POST', '/v1/auth/sign-in', credentials)); }
  catch (error) {
    if (!(error instanceof CodeScenarioHttpError) || error.status !== 401 || !create || persona.userId) throw error;
    try {
      await anonymous.request('POST', '/v1/auth/sign-up', { ...credentials, username: persona.username });
    } catch (signupError) {
      // A committed signup can lose its receipt; only canonical sign-in confirms it.
      if (!(signupError instanceof CodeScenarioHttpError) || signupError.status !== 409) throw signupError;
    }
    identity = object(await anonymous.request('POST', '/v1/auth/sign-in', credentials));
  }
  if (identity.requiresMfa || identity.requiresStepUp) throw new Error('The isolated Code Member requires an unsupported authentication continuation.');
  const token = text(identity.accessToken);
  const claims = object(JSON.parse(Buffer.from(text(token.split('.')[1]), 'base64url').toString('utf8')));
  const rawRoles = claims.role ?? claims.roles ?? claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
  const roles: unknown[] = Array.isArray(rawRoles) ? rawRoles : [rawRoles];
  const expectedRole = access && key === 'instructor' ? 'Owner' : 'Member';
  if (!roles.includes(expectedRole) || roles.some((role) => typeof role === 'string' && (/admin/i.test(role) ||
      (expectedRole === 'Member' && role === 'Owner')))) throw new Error('Code scenario identity has an unexpected administrative or membership role.');
  const tenantId = text(identity.tenantId);
  const userId = text(identity.userId);
  if ((expectedTenant && expectedTenant !== tenantId) || (persona.userId && persona.userId !== userId) ||
      (access && claims.tenant_id !== tenantId)) {
    throw new Error('Code persona actor/tenant does not match the persisted ownership manifest.');
  }
  if (!access) manifest.environment.tenantId = tenantId;
  persona.userId = userId;
  return api(manifest.environment.apiBaseUrl, token, tenantId);
}

export async function checkCodeBrowserAssets(webBaseUrl: string): Promise<void> {
  const response = await fetch(`${localOrigin(webBaseUrl)}/emception/manifest.json`, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Code browser artifacts are unavailable: HTTP ${response.status}.`);
  const metadata = object(await response.json());
  if (metadata.schemaVersion !== 2 || metadata.artifactVersion !== CODING_TOOLCHAIN.version || metadata.runtimeAbi !== CODING_TOOLCHAIN.runtimeAbi ||
      `sha256:${String(metadata.toolchainLockHash)}` !== CODING_TOOLCHAIN.artifactDigest ||
      !/^[a-f0-9]{64}$/.test(String(metadata.buildReceiptHash)) || !/^[a-f0-9]{64}$/.test(String(metadata.buildFingerprint))) {
    throw new Error('Code browser artifacts do not match the canonical coding toolchain.');
  }
}
