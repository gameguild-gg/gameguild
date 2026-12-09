// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEARNER_HOST_CASE_IDS, assertLearnerHostEvidence, resolveLearnerHostEnvironment } from './coding-learner-browser-contracts.mts';
import { createLearnerHostDefinition, probeCodingReviewApiSessions, resolveLearnerHostMembership } from './coding-learner-browser-proof.mts';
import { CODING_DIAGNOSTIC_STATES, CODING_FEEDBACK_THEMES } from './coding-feedback-contracts.mts';

/** @type {import('./coding-learner-browser-contracts.mts').LearnerHostEvidence} */
const complete = {
  kind: 'actual-host-coding-solving',
  nextHost: true,
  realApi: true,
  authentication: 'real-browser-credentials-route',
  personas: ['non-admin-course-owner', 'enrolled-member', 'independent-enrolled-member'],
  officialGrading: false,
  protectedDefinitions: [
    { family: 'function', ownerStatus: 200, learnerStatus: 403 },
    { family: 'standard-io', ownerStatus: 200, learnerStatus: 403 },
  ],
  cases: LEARNER_HOST_CASE_IDS.map((id) => ({ id, passed: true })),
  diagnostics: /** @type {const} */ (['function', 'standard-io']).flatMap(family =>
    CODING_FEEDBACK_THEMES.flatMap(theme => CODING_DIAGNOSTIC_STATES.map(state => ({ family, theme, state, contrastRatio: 7 })))),
  navigation: /** @type {const} */ (['function', 'standard-io']).flatMap(family => /** @type {const} */ (['en-US', 'pt-BR']).map(locale => ({
    family, locale, route: /** @type {const} */ ('learner'), listLinkActivated: true, destinationObserved: true,
    keyboardActivated: true, contextPreserved: true, returnedToList: true,
  }))),
  academicMutationsDuringPractice: 0,
  authoringMutationsDuringPractice: 0,
  privateLeaks: 0,
  activeRuntimeWorkers: 0,
  errors: [],
  cleanupErrors: [],
};

test('Retained review credentials are probed before a new login can evict their session', async () => {
  /** @type {string[]} */
  const events = [];
  let retainedActive = true;
  const retained = { id: 'retained' };
  const fresh = { id: 'fresh' };
  await probeCodingReviewApiSessions(retained, async () => {
    events.push('renew'); retainedActive = false; return fresh;
  }, async (kind, session) => {
    events.push(kind);
    if (kind === 'old-token') {
      assert.equal(retainedActive, true, 'The observer invalidated its retained credential before probing access.');
      assert.equal(session, retained);
    } else assert.equal(session, fresh);
  });
  assert.deepEqual(events, ['old-token', 'renew', 'fresh-session']);
});

test('A retained-session denial failure is preserved without issuing a replacement login', async () => {
  let renewed = false;
  const failure = new Error('Synthetic retained-session oracle failure.');
  await assert.rejects(probeCodingReviewApiSessions('retained', async () => {
    renewed = true; return 'fresh';
  }, async () => { throw failure; }), error => error === failure);
  assert.equal(renewed, false);
});

test('A failed replacement login never produces a fabricated fresh-session observation', async () => {
  /** @type {string[]} */
  const events = [];
  const failure = new Error('Synthetic renewed-session sign-in failure.');
  await assert.rejects(probeCodingReviewApiSessions('retained', async () => {
    events.push('renew'); throw failure;
  }, async kind => { events.push(kind); }), error => error === failure);
  assert.deepEqual(events, ['old-token', 'renew']);
});

test('A3 fixture: current wire cases put the polymorphic discriminator first', () => {
  for (const family of ['function', 'standard-io']) {
    if (family !== 'function' && family !== 'standard-io') throw new Error('Unknown fixture family.');
    const value = createLearnerHostDefinition(family, 'synthetic-private-marker');
    assert.equal(value.ExerciseType, family);
    assert.equal(value.Execution?.Limits.TimeLimitMs, 5000);
    assert.equal(value.Execution?.EntryPoint.Symbol, family === 'function' ? 'twice' : undefined);
    assert.ok(value.Problem?.Statement);
    assert.equal(value.Tests.Public.length, 1);
    assert.equal(value.Tests.Private.length, 1);
    for (const entry of [...value.Tests.Public, ...value.Tests.Private]) {
      assert.equal(Object.keys(entry)[0], 'kind');
      assert.equal(entry.kind, family === 'function' ? 'functional' : 'standard');
    }
    assert.equal(value.Data.Files['/home/user/main.cpp']?.Visibility, 'Public');
    assert.equal(value.Data.Files['/home/user/teacher-notes.txt']?.Visibility, 'Private');
    assert.equal(value.ValidationSolutions?.[0]?.Role, 'reference');
  }
});

test('A3 contract: consent and loopback-only environments precede fixture writes', () => {
  assert.deepEqual(resolveLearnerHostEnvironment({ E2E_RUN: '1' }), {
    webBaseUrl: 'http://localhost:3000',
    apiBaseUrl: 'http://localhost:8080',
  });
  assert.throws(() => resolveLearnerHostEnvironment({}), /E2E_RUN/);
  for (const url of [
    'https://example.com',
    'http://localhost.example.com',
    'http://user:pass@localhost',
    'http://localhost/path',
    'http://localhost?secret=value',
    'http://localhost/#fragment',
    'ftp://localhost',
  ]) {
    for (const key of ['PLAYWRIGHT_WEB_BASE_URL', 'API_BASE_URL']) {
      assert.throws(() => resolveLearnerHostEnvironment({ E2E_RUN: '1', [key]: url }), /loopback|origin/);
    }
  }
  for (const origin of ['http://127.0.0.1:3000', 'http://[::1]:3000', 'https://coding.localhost:3000']) {
    assert.equal(resolveLearnerHostEnvironment({ E2E_RUN: '1', PLAYWRIGHT_WEB_BASE_URL: origin }).webBaseUrl, origin);
  }
});

test('A3 contract: academic observations use the host progress membership, not a different enrollment identity', () => {
  const actor = { courseId: 'course-1', userId: 'learner-1' };
  const progress = { ...actor, enrollmentId: 'host-membership', id: 'canonical-enrollment' };
  assert.equal(resolveLearnerHostMembership(progress, actor), 'host-membership');
  for (const invalid of [
    null,
    [],
    { ...actor, id: 'canonical-enrollment' },
    { ...progress, enrollmentId: '' },
    { ...progress, enrollmentId: ' ' },
    { ...progress, enrollmentId: 1 },
    { ...progress, courseId: 'other-course' },
    { ...progress, userId: 'other-learner' },
  ]) assert.throws(() => resolveLearnerHostMembership(invalid, actor), /membership/);
});

test('A3 contract: every required named host case passes exactly once', () => {
  assert.doesNotThrow(() => assertLearnerHostEvidence(complete));
  for (const id of LEARNER_HOST_CASE_IDS) {
    assert.throws(() => assertLearnerHostEvidence({ ...complete, cases: complete.cases.filter((entry) => entry.id !== id) }), /case/);
    assert.throws(() => assertLearnerHostEvidence({ ...complete, cases: [...complete.cases, { id, passed: true }] }), /case/);
    assert.throws(() => assertLearnerHostEvidence({ ...complete, cases: complete.cases.map((entry) => ({ ...entry, passed: entry.id !== id })) }), /case/);
  }
});

test('A3 retains the eight original cases and independently requires current diagnostic observations', () => {
  assert.equal(LEARNER_HOST_CASE_IDS.length, 8);
  assert.throws(() => assertLearnerHostEvidence({ ...complete, diagnostics: [] }), /diagnostic/);
  assert.throws(() => assertLearnerHostEvidence({ ...complete, diagnostics: complete.diagnostics.map(value => ({ ...value, contrastRatio: 1.9 })) }), /contrast/);
});

test('B3 practice oracle refuses missing real course-to-activity navigation', () => {
  assert.throws(() => assertLearnerHostEvidence({ ...complete, navigation: [] }), /navigation/);
  assert.throws(() => assertLearnerHostEvidence({ ...complete, navigation: complete.navigation.map(value => ({ ...value, keyboardActivated: false })) }), /Navigation/);
});

test('A3 contract: successful practice cannot hide a failed protected authoring read or learner exposure', () => {
  for (const protectedDefinitions of [
    [],
    complete.protectedDefinitions.slice(0, 1),
    [...complete.protectedDefinitions, complete.protectedDefinitions[0]],
    complete.protectedDefinitions.map((entry) => ({ ...entry, ownerStatus: 403 })),
    complete.protectedDefinitions.map((entry) => ({ ...entry, learnerStatus: 200 })),
    complete.protectedDefinitions.map((entry) => ({ ...entry, learnerStatus: 404 })),
  ]) assert.throws(() => assertLearnerHostEvidence({ ...complete, protectedDefinitions }), /protected definition/);
});

test('A3 contract: local effects, private leaks, surviving workers and errors fail closed', () => {
  for (const field of ['academicMutationsDuringPractice', 'authoringMutationsDuringPractice', 'privateLeaks', 'activeRuntimeWorkers']) {
    for (const value of [1, -1, NaN, Infinity]) assert.throws(() => assertLearnerHostEvidence({ ...complete, [field]: value }), /effect|leak|worker|mutation/);
  }
  assert.throws(() => assertLearnerHostEvidence({ ...complete, errors: ['Actual browser failure'] }), /error/);
  assert.throws(() => assertLearnerHostEvidence({ ...complete, cleanupErrors: ['Owned cleanup failed'] }), /cleanup/);
});

test('A3 contract: a mock/admin proof cannot become real learner or official acceptance', () => {
  for (const defect of [
    { nextHost: false },
    { realApi: false },
    { authentication: 'mock-session' },
    { officialGrading: true },
    { kind: 'isolated-component' },
    { personas: ['SystemAdmin', 'enrolled-member', 'independent-enrolled-member'] },
  ])
    assert.throws(() => assertLearnerHostEvidence(Object.assign({}, complete, defect)), /scope|persona/);
});
