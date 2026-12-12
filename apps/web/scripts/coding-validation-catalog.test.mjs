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

test('tenant source selection requires the complete official host and no other access shortcut', () => {
  const entry = CODING_VALIDATION_CASES.find(row => row.id === 'CG-ACCESS-TENANT-001');
  assert.ok(entry);
  assert.deepEqual(entry.source, { kind: 'actual-host-coding-official-cycle', caseId: entry.id });
  for (const id of ['CG-ACCESS-OUTSIDER-001', 'CG-ACCESS-UNENROLLED-001', 'CG-ACCESS-REVIEWER-001']) {
    assert.deepEqual(CODING_VALIDATION_CASES.find(row => row.id === id)?.source, { kind: 'actual-host-coding-official-cycle', caseId: id });
  }
});

test('same-tenant access binds only to the complete official source', () => {
  for (const id of ['CG-ACCESS-OUTSIDER-001', 'CG-ACCESS-UNENROLLED-001', 'CG-ACCESS-REVIEWER-001']) {
    assert.deepEqual(CODING_VALIDATION_CASES.find(row => row.id === id)?.source,
      { kind: 'actual-host-coding-official-cycle', caseId: id });
  }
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
    assert.deepEqual(entry.source, { kind: 'actual-host-coding-official-cycle', caseId: entry.id });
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

const sharedGradingIds = [
  'CG-FUNCTION-REGRADE-001', 'CG-FUNCTION-OVERRIDE-001', 'CG-FUNCTION-GRADEBOOK-001',
  'CG-STANDARD-IO-REGRADE-001', 'CG-STANDARD-IO-OVERRIDE-001', 'CG-STANDARD-IO-GRADEBOOK-001',
];

test('delivery ownership preserves technical scope, every original ID and pending canonical status', () => {
  assert.equal(CODING_VALIDATION_CASES.length, 59);
  assert.equal(CODING_VALIDATION_CASES.filter(entry => entry.scope === 'core').length, 56);
  assert.equal(CODING_VALIDATION_CASES.filter(entry => entry.delivery === 'coding-completion').length, 50);
  assert.deepEqual(CODING_VALIDATION_CASES.filter(entry => entry.delivery === 'shared-grading').map(entry => entry.id).sort(), [...sharedGradingIds].sort());
  for (const entry of CODING_VALIDATION_CASES) {
    assert.equal(entry.delivery, entry.scope === 'core'
      ? sharedGradingIds.includes(entry.id) ? 'shared-grading' : 'coding-completion'
      : entry.scope, entry.id);
    assert.notEqual(entry.baseline.status, 'pass');
  }
});

test('delivery selection requires every matching obligation while diagnostic ID selection stays bounded', () => {
  const completion = selectCodingValidationCases({ delivery: 'coding-completion' });
  assert.equal(completion.length, 50);
  assert.ok(completion.every(entry => entry.scope === 'core' && !sharedGradingIds.includes(entry.id)));
  assert.deepEqual(selectCodingValidationCases({ delivery: 'shared-grading' }).map(entry => entry.id).sort(), [...sharedGradingIds].sort());
  assert.deepEqual(selectCodingValidationCases({ delivery: 'phase-05' }).map(entry => entry.id), ['CG-CANVAS-001']);
  const functionIds = completion.filter(entry => entry.families.includes('function')).map(entry => entry.id);
  assert.deepEqual(selectCodingValidationCases({ delivery: 'coding-completion', families: ['function'], ids: [...functionIds].reverse() }).map(entry => entry.id), functionIds);
  assert.equal(selectCodingValidationCases({ ids: [functionIds[0]] }).length, 1);
  for (const selection of [
    { delivery: 'unknown' }, { delivery: '' }, { delivery: null },
    { delivery: 'coding-completion', ids: [] },
    { delivery: 'coding-completion', ids: [functionIds[0], functionIds[0]] },
    { delivery: 'coding-completion', ids: ['unknown'] },
    { delivery: 'coding-completion', families: ['function'], ids: functionIds.slice(1) },
    { delivery: 'coding-completion', ids: [functionIds[0]] },
    { delivery: 'shared-grading', ids: [sharedGradingIds[0]] },
    { delivery: 'shared-grading', scope: 'phase-05' },
  ]) assert.throws(() => selectCodingValidationCases(selection), /delivery|select|case|scope|obligation/i);
});

test('catalog rejects missing or incompatible delivery ownership without relaxing the case oracle', () => {
  const first = CODING_VALIDATION_CASES[0];
  const canvas = CODING_VALIDATION_CASES.find(entry => entry.id === 'CG-CANVAS-001');
  assert.ok(first && canvas);
  for (const [id, delivery] of [
    [first.id, undefined], [first.id, 'unknown'],
    [first.id, 'phase-05'], [canvas.id, 'coding-completion'],
  ]) {
    const malformed = CODING_VALIDATION_CASES.map(entry => ({ ...entry }));
    const target = malformed.find(entry => entry.id === id);
    assert.ok(target);
    assert.equal(Reflect.set(target, 'delivery', delivery), true);
    assert.throws(() => assertCodingValidationCatalog(malformed), /delivery/i);
  }
});

test('bounded gradebook cases map only to the extended official oracle, not broader weighted/replay coverage', () => {
  for (const family of ['FUNCTION', 'STANDARD-IO']) {
    const basic = CODING_VALIDATION_CASES.find(entry => entry.id === `CG-${family}-BASIC-GRADEBOOK-001`);
    const broader = CODING_VALIDATION_CASES.find(entry => entry.id === `CG-${family}-GRADEBOOK-001`);
    assert.ok(basic && broader);
    assert.equal(basic.delivery, 'coding-completion');
    assert.equal(basic.baseline.status, 'harness-gap');
    assert.deepEqual(basic.source, { kind: 'actual-host-coding-official-cycle', caseId: basic.id });
    assert.match(basic.steps.join(' '), /correct.*incorrect/i);
    assert.match(basic.expected.api.join(' '), /fresh/i);
    assert.match(basic.expected.grading.join(' '), /course total/i);
    assert.match(basic.expected.release.join(' '), /withheld/i);
    assert.match(basic.expected.grading.join(' '), /practice/i);
    assert.equal(broader.delivery, 'shared-grading');
    assert.match(broader.steps.join(' '), /positive-weight.*zero-weight/i);
    assert.match(broader.steps.join(' '), /replay/i);
  }
});

test('catalog and documentation cannot write a canonical status or include a quiz case ID', () => {
  const source = readFileSync(new URL('./coding-validation-catalog.mts', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /writeFile|appendFile|node:child_process|QG-[A-Z]/);
  assert.ok(CODING_VALIDATION_CASES.every((entry) => !entry.id.startsWith('QG-')));
});
