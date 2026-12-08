import 'server-only';

import { getSession, getToken } from '@/auth';
import { getGradingScenarioLabAccess } from '../../access.server';
import { codeStaffReviewScope, localOrigin, object, type CodeManifest } from './contracts';

const uuid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

export async function setCodeStaffReview(manifest: CodeManifest, enabled: boolean): Promise<void> {
  const scope = codeStaffReviewScope(manifest);
  const base = localOrigin(manifest.environment.apiBaseUrl);
  const access = await getGradingScenarioLabAccess();
  if (!access.allowed || access.webBaseUrl !== localOrigin(manifest.environment.webBaseUrl)) {
    throw new Error('Staff permission preparation requires the current local SystemAdmin web-lab request.');
  }
  const session = await getSession();
  const actorId = session?.user?.id;
  const token = await getToken();
  if (!actorId || !uuid.test(actorId) || !token) throw new Error('The current lab operator credentials are unavailable.');
  // The existing command DTO requires this field; its handler still derives the actor from authentication.
  const body = { tenantId: { value: scope.tenantId }, userId: scope.userId, permissions: [scope.permission],
    [enabled ? 'grantedBy' : 'revokedBy']: actorId, reason: `Code lab ${manifest.marker}: review-only Member.` };
  const response = await fetch(`${base}/api/v1/authorization/tenants/${enabled ? 'grant' : 'revoke'}`, {
    method: 'POST', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(30_000),
    headers: { Authorization: `Bearer ${token}`, 'X-Tenant-Id': scope.tenantId, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Staff permission ${enabled ? 'grant' : 'revoke'} failed: HTTP ${response.status}.`);
  let receipt: Record<string, unknown>;
  try { receipt = object(await response.json()); }
  catch { throw new Error('The staff permission mutation returned an invalid receipt.'); }
  if (enabled ? typeof receipt.permissionId !== 'string' || !uuid.test(receipt.permissionId) : receipt.success !== true) {
    throw new Error('The staff permission mutation returned an invalid receipt.');
  }
}
