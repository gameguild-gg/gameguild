// @ts-check
import assert from 'node:assert/strict';
import test from 'node:test';
import { CODING_VALIDATION_CASES } from './coding-validation-catalog.mts';
import { CORE_CODING_PROOF_CASE_IDS } from './coding-cycle-core-contracts.mts';
import { LEARNER_HOST_CASE_IDS } from './coding-learner-browser-contracts.mts';
import { planCodingValidationExecution } from './coding-validation-orchestration.mts';
import { planCodingValidationProfile } from './coding-validation-profiles.mts';

const catalog = CODING_VALIDATION_CASES;
const manual = 'CG-MANUAL-CORE-001';

test('smoke executes both complete original practice and official groups, not a filtered old report', () => {
  const profile = planCodingValidationProfile('smoke', catalog);
  assert.equal(profile.profile, 'smoke');
  assert.deepEqual(profile.selection, { ids: [...LEARNER_HOST_CASE_IDS, ...CORE_CODING_PROOF_CASE_IDS] });
  assert.equal(profile.selection.ids.length, 36);
  assert.deepEqual(profile.pendingHumanCaseIds, [manual]);
  const plan = planCodingValidationExecution(profile.selection);
  assert.deepEqual(plan.blockedCaseIds, []);
  assert.deepEqual(plan.groups.map(group => [group.sourceKind, group.requiredSourceCaseIds]), [
    ['actual-host-coding-solving', [...LEARNER_HOST_CASE_IDS]],
    ['actual-host-coding-official-cycle', [...CORE_CODING_PROOF_CASE_IDS]],
  ]);
});

test('full selects all 49 automatic completion obligations and explicitly retains human acceptance separately', () => {
  const profile = planCodingValidationProfile('full', catalog);
  assert.equal(profile.profile, 'full');
  assert.equal(profile.selection.ids.length, 49);
  assert.equal(new Set(profile.selection.ids).size, 49);
  assert.deepEqual(profile.selection.ids, catalog.filter(row => row.delivery === 'coding-completion' && row.id !== manual).map(row => row.id));
  assert.deepEqual(profile.pendingHumanCaseIds, [manual]);
  const plan = planCodingValidationExecution(profile.selection);
  assert.deepEqual(plan.blockedCaseIds, []);
  assert.equal(plan.groups.length, 6);
  assert.deepEqual(plan.groups.flatMap(group => group.requestedCaseIds).sort(), [...profile.selection.ids].sort());
  for (const group of plan.groups) assert.deepEqual([...group.requestedCaseIds].sort(), [...group.requiredSourceCaseIds].sort());
  assert.deepEqual(planCodingValidationExecution({ delivery: 'coding-completion' }).blockedCaseIds, [manual]);
});

test('unknown or compound profiles fail before any execution plan is created', () => {
  for (const value of [undefined, null, '', 'FULL', 'all', [], ['full'], {}, { profile: 'full' }, 1])
    assert.throws(() => planCodingValidationProfile(value, catalog), TypeError);
});

test('full fails closed on an unmapped automatic obligation instead of silently filtering it away', () => {
  const changed = catalog.map(row => row.id === 'CG-CONTRACT-PARITY-001' ? { ...row, source: null } : row);
  assert.throws(() => planCodingValidationProfile('full', changed), /unmapped|source/i);
});

test('smoke cannot omit an original practice obligation whose source disappeared', () => {
  const changed = catalog.map(row => row.id === 'UX05-A3-function-solve' ? { ...row, source: null } : row);
  assert.throws(() => planCodingValidationProfile('smoke', changed), /unmapped|source/i);
});

test('missing, duplicated or reclassified manual acceptance cannot become an automatic pass', () => {
  for (const changed of [catalog.filter(row => row.id !== manual), [...catalog, ...catalog.filter(row => row.id === manual)],
    catalog.map(row => row.id === manual ? { ...row, layers: row.layers.filter(layer => layer !== 'human') } : row)])
    assert.throws(() => planCodingValidationProfile('full', changed), /manual|human|unique/i);
});

test('shared matrix and later capabilities remain outside both automation profiles without changing the catalog', () => {
  const before = JSON.stringify(catalog);
  for (const name of ['smoke', 'full']) {
    const profile = planCodingValidationProfile(name, catalog);
    for (const row of catalog.filter(row => row.delivery !== 'coding-completion'))
      assert.ok(!profile.selection.ids.includes(row.id), row.id);
  }
  assert.equal(JSON.stringify(catalog), before);
});
