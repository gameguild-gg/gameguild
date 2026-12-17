// @ts-check
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { AUTHORING_HOST_CASE_IDS } from './coding-authoring-browser-contracts.mts';
import { createCodingValidationCandidate } from './coding-validation-evidence.mts';
import { recordCodingValidationReport, writeCodingValidationReport } from './coding-validation-report.mts';

function source() {
  return { kind: 'actual-host-coding-authoring', nextHost: true, realApi: true, officialGrading: false,
    persona: 'non-admin-course-owner', commit: 'a'.repeat(40),
    environment: { webBaseUrl: 'http://localhost:3000', apiBaseUrl: 'http://localhost:8080' },
    hashes: Object.fromEntries([
      'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.API.dll',
      'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.CodeAdapter.dll',
      'apps/web/scripts/coding-authoring-browser-contracts.mts', 'apps/web/scripts/coding-authoring-browser-proof.mts',
      'packages/features/coding-surface/src/authoring-surface.tsx',
      'packages/features/coding-surface/src/authoring-fields.tsx',
      'packages/features/coding-surface/src/authoring-types.ts',
    ].map(path => [path, 'b'.repeat(64)])),
    cases: AUTHORING_HOST_CASE_IDS.map(id => ({ id, passed: true })), compilerRequests: 0, academicBrowserRequests: 0,
    cleanupErrors: [], errors: [], passed: true, token: 'PRIVATE-PROFILE-TOKEN', password: 'PRIVATE-PROFILE-PASSWORD' };
}

for (const passed of [true, false]) {
  test(`recording a ${passed ? 'passing' : 'failed'} source returns its exact private sanitized candidate without approving the plan`, async t => {
    const root = await mkdtemp(join(tmpdir(), 'coding-profile-output-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    const raw = source();
    raw.passed = passed;
    const recorded = await recordCodingValidationReport(raw, root);
    assert.deepEqual(recorded.candidate, createCodingValidationCandidate(raw));
    assert.equal(recorded.candidate.sourceOraclePassed, passed);
    assert.equal(recorded.candidate.canonicalStatusUpdated, false);
    assert.equal((await stat(recorded.directory)).mode & 0o777, 0o700);
    for (const name of ['report.json', 'report.md']) {
      const path = join(recorded.directory, name);
      const text = await readFile(path, 'utf8');
      assert.doesNotMatch(text, /PRIVATE-PROFILE/);
      assert.equal((await stat(path)).mode & 0o777, 0o600);
    }
    assert.deepEqual(JSON.parse(await readFile(join(recorded.directory, 'report.json'), 'utf8')), recorded.candidate);
    if (!passed) assert.equal(recorded.candidate.cases.filter(row => row.status === 'pass').length, 0);
  });
}

test('the original writer still throws for a failed oracle after persisting its failed candidate', async t => {
  const root = await mkdtemp(join(tmpdir(), 'coding-profile-original-output-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const raw = source();
  raw.passed = false;
  await assert.rejects(writeCodingValidationReport(raw, root), /source oracle failed/i);
  const directories = await readdir(root);
  assert.equal(directories.length, 1);
  assert.deepEqual(JSON.parse(await readFile(join(root, directories[0], 'report.json'), 'utf8')), createCodingValidationCandidate(raw));
});

test('an unknown source or failed filesystem publication cannot be reported as recorded evidence', async t => {
  const root = await mkdtemp(join(tmpdir(), 'coding-profile-invalid-output-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await assert.rejects(recordCodingValidationReport({ kind: 'untrusted', token: 'PRIVATE-PROFILE-TOKEN' }, root), TypeError);
  assert.deepEqual(await readdir(root), []);
  const blocked = join(root, 'not-a-directory');
  await writeFile(blocked, 'owned fixture', { flag: 'wx', mode: 0o600 });
  await assert.rejects(recordCodingValidationReport(source(), blocked));
});
