// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CORE_CODING_CASE_IDS, assertCoreCodingEvidence } from './coding-cycle-core-contracts.mts';
import { createCoreCodingDefinition } from './coding-learner-browser-proof.mts';

/** @type {import('./coding-cycle-core-contracts.mts').CoreCodingEvidence} */
const complete = {
  kind: 'actual-host-coding-official-cycle', nextHost: true, realApi: true,
  authentication: 'real-browser-credentials-route', officialGrading: true,
  personas: ['non-admin-course-owner', 'enrolled-member', 'independent-enrolled-member'],
  cases: CORE_CODING_CASE_IDS.map((id) => ({ id, passed: true })),
  flows: /** @type {const} */ (['function', 'standard-io']).flatMap((family) =>
    /** @type {const} */ (['correct', 'incorrect']).map((answer) => ({
      family, answer, captureRequests: 2, sameResponseAndKey: true,
      attemptCount: 1, roundCount: 1, snapshotMatches: true, localDraftIgnored: true,
      frozenReview: true, withheldBeforeAndAfterReview: true, freshSessionFeedback: true,
      automatedScore: answer === 'correct' ? 10_000 : 0, finalScore: answer === 'correct' ? 10_000 : 0,
      releasedScore: answer === 'correct' ? 10_000 : 0, maxScore: 10_000,
    }))),
  privateLeaks: 0, activeRuntimeWorkers: 0, errors: [], cleanupErrors: [],
};

test('official core oracle requires every named case exactly once', () => {
  assert.doesNotThrow(() => assertCoreCodingEvidence(complete));
  for (const id of CORE_CODING_CASE_IDS) {
    assert.throws(() => assertCoreCodingEvidence({ ...complete, cases: complete.cases.filter((value) => value.id !== id) }), /case/);
    assert.throws(() => assertCoreCodingEvidence({ ...complete, cases: [...complete.cases, { id, passed: true }] }), /case/);
    assert.throws(() => assertCoreCodingEvidence({ ...complete, cases: complete.cases.map((value) => ({ ...value, passed: value.id !== id })) }), /case/);
  }
});

test('official core fixtures are separate addition families with positive, zero and negative cases', () => {
  for (const family of /** @type {const} */ (['function', 'standard-io'])) {
    const definition = createCoreCodingDefinition(family, 'synthetic-private-marker');
    assert.equal(definition.ExerciseType, family);
    assert.equal(definition.Tests.Public.length, 2);
    assert.equal(definition.Tests.Private.length, 1);
    assert.equal(definition.Execution?.Limits.TimeLimitMs, 5000);
    assert.equal(definition.Execution?.EntryPoint.Symbol, family === 'function' ? 'add' : undefined);
    const tests = [...definition.Tests.Public, ...definition.Tests.Private];
    for (const [index, expected] of [5, 0, -5].entries()) {
      const value = tests[index];
      assert.ok(value);
      assert.equal(Object.keys(value)[0], 'kind');
      if (value.kind === 'functional') {
        assert.equal(family, 'function');
        assert.equal(value.Function.FunctionName, 'add');
        assert.equal(value.Function.Parameters.length, 2);
        assert.equal(value.Cases[0]?.Expected.Content, expected);
      } else {
        assert.equal(family, 'standard-io');
        assert.equal(value.Stdout, `${expected}\n`);
      }
    }
    assert.ok(definition.ValidationSolutions?.[0]?.Files[0]?.Content.includes('left + right'));
    assert.ok(definition.Data.Files['/home/user/main.cpp']?.Content.includes('999'));
    assert.equal(definition.Data.Files['/home/user/teacher-notes.txt']?.Visibility, 'Private');
  }
});

test('official core oracle refuses missing/duplicated families and false flow observations', () => {
  assert.throws(() => assertCoreCodingEvidence({ ...complete, flows: complete.flows.slice(1) }), /flow/);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, flows: [complete.flows[0], complete.flows[0], ...complete.flows.slice(2)] }), /flow/);
  for (const [key, value] of Object.entries(complete.flows[0])) {
    if (key === 'family' || key === 'answer') continue;
    const broken = { ...complete.flows[0], [key]: typeof value === 'boolean' ? false : -1 };
    assert.throws(() => assertCoreCodingEvidence({ ...complete, flows: [broken, ...complete.flows.slice(1)] }), /flow/);
  }
});

test('official core oracle does not accept local solving, admin substitution or leaked resources', () => {
  for (const defect of [
    { nextHost: false }, { realApi: false }, { officialGrading: false }, { authentication: 'mock' },
    { personas: ['SystemAdmin', 'enrolled-member', 'independent-enrolled-member'] },
    { privateLeaks: 1 }, { activeRuntimeWorkers: 1 }, { errors: ['failed'] }, { cleanupErrors: ['failed'] },
  ]) assert.throws(() => assertCoreCodingEvidence(Object.assign({}, complete, defect)), /host|persona|leak|worker|error|cleanup/);
});
