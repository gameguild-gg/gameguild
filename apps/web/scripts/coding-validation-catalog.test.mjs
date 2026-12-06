// @ts-check
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { AUTHORING_HOST_CASE_IDS } from './coding-authoring-browser-contracts.mts';
import { LEARNER_HOST_CASE_IDS } from './coding-learner-browser-contracts.mts';
import { CORE_CODING_CASE_IDS, CORE_CODING_TECHNICAL_CASE_IDS, CORE_CODING_SUBMISSION_CASE_IDS, CORE_CODING_WORKER_CASE_IDS, CORE_CODING_TIMEOUT_CASE_IDS, CORE_CODING_CANCELLATION_CASE_IDS } from './coding-cycle-core-contracts.mts';
import { CODING_VALIDATION_STATUSES } from './coding-validation-contracts.mts';
import { CODING_VALIDATION_CASES, assertCodingValidationCatalog, selectCodingValidationCases } from './coding-validation-catalog.mts';

test('catalog preserves every existing host ID and original evidence owner exactly once', () => {
  assert.ok(CODING_VALIDATION_CASES.length > 25, 'The named missing core cases must be visible.');
  for (const [kind, ids] of /** @type {const} */ ([
    ['actual-host-coding-authoring', AUTHORING_HOST_CASE_IDS],
    ['actual-host-coding-solving', LEARNER_HOST_CASE_IDS],
    ['actual-host-coding-official-cycle', CORE_CODING_CASE_IDS],
  ])) for (const id of ids) {
    const entries = CODING_VALIDATION_CASES.filter((entry) => entry.id === id);
    assert.equal(entries.length, 1, id);
    assert.deepEqual(entries[0]?.source, { kind, caseId: id });
    assert.equal(entries[0]?.baseline.status, 'partial');
  }
  assert.doesNotThrow(() => assertCodingValidationCatalog(CODING_VALIDATION_CASES));
});

test('every requirement retains a mapped obligation without promoting broader scope', () => {
  for (let index = 1; index <= 22; index++) {
    const id = `CS-REF-${String(index).padStart(2, '0')}`;
    assert.ok(CODING_VALIDATION_CASES.some((entry) => entry.requirements.includes(id)), id);
  }
  assert.ok(CODING_VALIDATION_CASES.some((entry) => entry.scope === 'phase-05' && entry.requirements.includes('CS-REF-10')));
  assert.ok(CODING_VALIDATION_CASES.some((entry) => entry.scope === 'phase-06' && entry.requirements.includes('CS-REF-17')));
  assert.ok(CODING_VALIDATION_CASES.some((entry) => entry.scope === 'accepted-limitation' && entry.requirements.includes('CS-REF-18')));
  assert.ok(CODING_VALIDATION_CASES.every((entry) => entry.baseline.status !== 'pass'));
});

test('both families have explicit technical, regrade, override and gradebook oracles', () => {
  for (const family of ['function', 'standard-io']) for (const operation of [
    'COMPILE', 'RUNTIME', 'TIMEOUT', 'CANCEL', 'WORKER', 'SUBMISSION', 'REGRADE', 'OVERRIDE', 'GRADEBOOK',
  ]) {
    const id = `CG-${family.toUpperCase()}-${operation}-001`;
    const entry = CODING_VALIDATION_CASES.find((value) => value.id === id);
    assert.ok(entry, id);
    assert.deepEqual(entry.families, [family]);
    assert.equal(entry.scope, 'core');
    assert.deepEqual(entry.source, [...CORE_CODING_TECHNICAL_CASE_IDS, ...CORE_CODING_SUBMISSION_CASE_IDS, ...CORE_CODING_WORKER_CASE_IDS, ...CORE_CODING_TIMEOUT_CASE_IDS, ...CORE_CODING_CANCELLATION_CASE_IDS].some((value) => value === id)
      ? { kind: 'actual-host-coding-official-cycle', caseId: id } : null,
    'Only named checks in the complete extended oracle can use its source.');
    assert.equal(entry.baseline.status, 'harness-gap');
    assert.ok(entry.expected.api.length && entry.expected.grading.length && entry.expected.release.length);
  }
  for (const suffix of ['OUTSIDER', 'UNENROLLED', 'REVIEWER', 'TENANT']) {
    const entry = CODING_VALIDATION_CASES.find((value) => value.id === `CG-ACCESS-${suffix}-001`);
    assert.ok(entry);
    assert.equal(entry.suite, 'access');
    assert.equal(entry.scope, 'core');
    assert.equal(entry.source, null);
  }
});

test('catalog rejects empty coverage, duplicates, unexplained skips and nonobservable acceptance', () => {
  const first = CODING_VALIDATION_CASES[0];
  assert.ok(first);
  for (const broken of [
    [], [...CODING_VALIDATION_CASES, first],
    [{ ...first, title: '' }], [{ ...first, families: [] }], [{ ...first, steps: [] }],
    [{ ...first, personas: [] }], [{ ...first, layers: [] }], [{ ...first, forbiddenData: [] }],
    [{ ...first, expected: { ...first.expected, api: [] } }],
    [{ ...first, baseline: { ...first.baseline, reason: '' } }],
    [{ ...first, baseline: { ...first.baseline, tracking: '' } }],
    [{ ...first, requirements: ['CS-REF-99'] }],
    [Object.assign({}, first, { owner: 'unknown' })],
    [Object.assign({}, first, { suite: 'unknown' })],
    [Object.assign({}, first, { layers: ['database'] })],
    [Object.assign({}, first, { personas: ['SystemAdmin'] })],
    [{ ...first, baseline: Object.assign({}, first.baseline, { status: 'skipped' }) }],
    [{ ...first, source: { kind: first.source?.kind ?? 'actual-host-coding-authoring', caseId: 'unmapped' } }],
    [{ ...first, expected: { ...first.expected, api: ['Read the database directly to accept the grade.'] } }],
  ]) assert.throws(() => assertCodingValidationCatalog(broken), /catalog|case|oracle|status|source|tracking|requirement/i);
  assert.equal(CODING_VALIDATION_STATUSES.length, 8);
});

test('selection is deterministic, scoped and refuses unknown, duplicate or filtered-out requests', () => {
  const all = selectCodingValidationCases();
  assert.ok(all.length > 25);
  assert.ok(all.every((entry) => entry.scope === 'core'));
  assert.deepEqual(selectCodingValidationCases({ scope: undefined, ids: undefined, families: undefined }), all);
  const ids = ['UX05-C-function-frozen-review', 'UX05-A3-function-solve'];
  const selected = selectCodingValidationCases({ ids, families: ['function'] });
  assert.deepEqual(selected.map((entry) => entry.id), [...ids].reverse());
  assert.ok(selected.every((entry) => entry.families.includes('function')));
  assert.ok(selectCodingValidationCases({ scope: 'phase-05' }).every((entry) => entry.scope === 'phase-05'));
  for (const input of [
    { ids: [] }, { families: [] }, { ids: ['unknown'] }, { ids: [ids[0], ids[0]] },
    { families: ['function', 'function'] }, { families: ['ruby'] }, { scope: 'unknown' },
    { ids: ['UX05-A3-standard-io-solve'], families: ['function'] },
    { ids: ['CG-CANVAS-001'] },
    null, [], { ids: 'UX05-A3-function-solve' }, { families: 1 }, { ids, unknown: true },
  ]) assert.throws(() => selectCodingValidationCases(input), /select|case|scope|family|families/i);
});

test('catalog and documentation cannot write a canonical status or include a quiz case ID', () => {
  const source = readFileSync(new URL('./coding-validation-catalog.mts', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /writeFile|appendFile|node:child_process|QG-[A-Z]/);
  assert.ok(CODING_VALIDATION_CASES.every((entry) => !entry.id.startsWith('QG-')));
});
