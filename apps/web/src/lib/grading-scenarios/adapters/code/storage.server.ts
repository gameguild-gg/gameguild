import 'server-only';

import { randomBytes, randomUUID } from 'node:crypto';
import { chmod, mkdir, open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { CODE_SCENARIO_KEY, localOrigin, parseCodeManifest, selectCodeTargets, type CodeManifest } from './contracts';
import type { CodeScenarioStore } from './ports';

export function createCodeManifest(targets: readonly string[], apiBaseUrl: string, webBaseUrl: string): CodeManifest {
  const runId = randomUUID();
  const suffix = runId.replaceAll('-', '').slice(0, 6);
  const now = new Date().toISOString();
  function persona(label: string) {
    return { email: `${label}.${suffix}@cgs.test`, username: `${label}-${suffix}`, password: `Cgs!${randomBytes(4).toString('hex')}`, userId: null, enrollmentId: null };
  }
  return parseCodeManifest({
    schemaVersion: 1, scenarioKey: CODE_SCENARIO_KEY, runId, marker: `cgs-${runId.replaceAll('-', '').slice(0, 12)}`,
    createdAt: now, updatedAt: now, environment: { apiBaseUrl: localOrigin(apiBaseUrl), webBaseUrl: localOrigin(webBaseUrl), tenantId: null },
    checkpoint: 'empty', personas: { instructor: persona('instructor'), learnerA: persona('learner-a'), learnerB: persona('learner-b'),
      learnerC: persona('learner-c'), learnerD: persona('learner-d'), outsider: persona('outsider'), staffReviewer: persona('reviewer') },
    resources: { courseId: null, courseSlug: null, assessmentGroupId: null, accessTenantId: null, accessMembershipId: null, staffReviewGrant: false, targets: selectCodeTargets(targets).map((key) => ({ key, contentId: null, contentSlug: null, assessmentId: null, revisionId: null, testRunId: null, workerVerified: false })) },
    diagnostic: null,
  });
}

export function createCodeScenarioStore(directory = resolve(process.cwd(), 'test-results/coding-grading-scenarios/basic-coding')): CodeScenarioStore {
  const manifestPath = resolve(directory, 'manifest.json');
  const lockPath = resolve(directory, 'operation.lock');
  const prepareDirectory = async () => {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    await chmod(directory, 0o700);
  };
  return {
    async read() {
      try { return parseCodeManifest(JSON.parse(await readFile(manifestPath, 'utf8'))); }
      catch (error) { if (isMissing(error)) return null; throw error; }
    },
    async write(manifest) {
      const value = parseCodeManifest(manifest);
      await prepareDirectory();
      const temporary = `${manifestPath}.${randomUUID()}.tmp`;
      try {
        await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
        await rename(temporary, manifestPath);
      } finally { await rm(temporary, { force: true }); }
    },
    async remove() { await rm(manifestPath, { force: true }); },
    async locked(work) {
      await prepareDirectory();
      const token = randomUUID();
      let handle;
      try { handle = await open(lockPath, 'wx', 0o600); }
      catch (error) {
        if (error && typeof error === 'object' && 'code' in error && error.code === 'EEXIST') {
          throw new Error('Code scenario is locked by another operation. If a process was interrupted, confirm it has stopped before removing its operation.lock.');
        }
        throw error;
      }
      try {
        await handle.writeFile(JSON.stringify({ pid: process.pid, token }));
        await handle.close();
        return await work();
      } finally {
        await handle.close();
        // An unrelated replacement lock must never be removed by this operation.
        const owner: unknown = JSON.parse(await readFile(lockPath, 'utf8'));
        if (owner && typeof owner === 'object' && 'token' in owner && owner.token === token) await rm(lockPath);
      }
    },
  };
}

export function isMissing(error: unknown): boolean {
  return !!error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT';
}
