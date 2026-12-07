// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CODING_NAVIGATION_LOCALES, CODING_ACCESS_ACTORS, CODING_ACCESS_OPERATIONS, CODING_ACCESS_UI_ROUTES, assertCodingNavigationEvidence, assertCodingAccessEvidence, assertCodingReviewerThemes, assertCodingReviewerSelection, assertCodingAccessUiEvidence } from './coding-navigation-contracts.mts';

/** @param {'learner' | 'reviewer'} route @returns {import('./coding-navigation-contracts.mts').CodingNavigationEvidence[]} */
export function navigationFixture(route) {
  return /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
    family, locale, route, listLinkActivated: true, destinationObserved: true, keyboardActivated: true,
    contextPreserved: true, returnedToList: true,
  })));
}

/** @returns {import('./coding-navigation-contracts.mts').CodingAccessEvidence[]} */
export function accessFixture() {
  return /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_ACCESS_ACTORS.flatMap(actor => CODING_ACCESS_OPERATIONS.map(operation => ({
    family, actor, operation, status: 403, redactedDenial: true, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true,
  }))));
}

/** @returns {import('./coding-navigation-contracts.mts').CodingAccessUiEvidence[]} */
export function accessUiFixture() {
  return /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_NAVIGATION_LOCALES.flatMap(locale =>
    CODING_ACCESS_ACTORS.flatMap(actor => (actor === 'outsider' ? [...CODING_ACCESS_UI_ROUTES, /** @type {const} */ ('activity')] : CODING_ACCESS_UI_ROUTES).map(route => ({
      family, locale, actor, route, status: route === 'activity' ? 200 : 403,
      denial: route === 'activity' ? /** @type {const} */ ('enrollment-required') : /** @type {const} */ ('forbidden'),
      destinationRetained: true, denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true,
      noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
    })))));
}

test('B3 UI denials require every known route/actor/locale and distinguish enrollment from forbidden', () => {
  const evidence = accessUiFixture();
  assert.equal(evidence.length, 36);
  assert.doesNotThrow(() => assertCodingAccessUiEvidence(evidence));
  assert.doesNotThrow(() => assertCodingAccessUiEvidence(evidence.map(value => ({ ...value, status: 200 }))));
  for (const [index, entry] of evidence.entries()) {
    assert.throws(() => assertCodingAccessUiEvidence(evidence.filter((_, key) => key !== index)), /UI denial/);
    assert.throws(() => assertCodingAccessUiEvidence([...evidence, entry]), /UI denial/);
    for (const status of [201, 302, 400, 401, 404, 409, 500, NaN, Infinity]) {
      assert.throws(() => assertCodingAccessUiEvidence(evidence.map((value, key) => key === index ? { ...value, status } : value)), /UI access/);
    }
    for (const field of /** @type {const} */ (['destinationRetained', 'denialVisible', 'privateDataAbsent', 'privateControlsAbsent', 'noRuntimeWorkers', 'academicSnapshotsUnchanged'])) {
      for (const invalid of [false, undefined]) assert.throws(() => assertCodingAccessUiEvidence(evidence.map((value, key) => key === index ? { ...value, [field]: invalid } : value)), /UI access/);
    }
    assert.throws(() => assertCodingAccessUiEvidence(evidence.map((value, key) => key === index ? { ...value, denial: value.denial === 'forbidden' ? 'enrollment-required' : 'forbidden' } : value)), /UI access/);
    assert.throws(() => assertCodingAccessUiEvidence(evidence.map((value, key) => key === index ? { ...value, actor: 'independent-learner', route: 'activity' } : value)), /UI access/);
  }
});

test('B3 requires both real navigation families/locales without weakening previous host oracles', () => {
  for (const route of /** @type {const} */ (['learner', 'reviewer'])) {
    const evidence = navigationFixture(route);
    assert.doesNotThrow(() => assertCodingNavigationEvidence(evidence, route));
    for (const [index, entry] of evidence.entries()) {
      assert.throws(() => assertCodingNavigationEvidence(evidence.filter((_, key) => key !== index), route), /navigation/);
      assert.throws(() => assertCodingNavigationEvidence([...evidence, entry], route), /navigation/);
      for (const field of /** @type {const} */ (['listLinkActivated', 'destinationObserved', 'keyboardActivated', 'contextPreserved', 'returnedToList'])) {
        assert.throws(() => assertCodingNavigationEvidence(evidence.map((value, key) => key === index ? { ...value, [field]: false } : value), route), /Navigation/);
      }
    }
    assert.throws(() => assertCodingNavigationEvidence(evidence, route === 'learner' ? 'reviewer' : 'learner'), /Navigation/);
  }
});

test('B3 requires authorization rather than binding, server or missing-resource failures', () => {
  const evidence = accessFixture();
  assert.doesNotThrow(() => assertCodingAccessEvidence(evidence));
  for (const [index, entry] of evidence.entries()) {
    assert.throws(() => assertCodingAccessEvidence(evidence.filter((_, key) => key !== index)), /access/);
    assert.throws(() => assertCodingAccessEvidence([...evidence, entry]), /access/);
    for (const status of [200, 400, 401, 404, 409, 500, NaN, Infinity]) {
      assert.throws(() => assertCodingAccessEvidence(evidence.map((value, key) => key === index ? { ...value, status } : value)), /Access/);
    }
    for (const field of /** @type {const} */ (['redactedDenial', 'instructorSnapshotUnchanged', 'learnerSnapshotUnchanged'])) {
      assert.throws(() => assertCodingAccessEvidence(evidence.map((value, key) => key === index ? { ...value, [field]: false } : value)), /Access/);
    }
  }
});

test('B3 supported themes require actual persistence and independently readable controls', () => {
  const evidence = /** @type {const} */ (['function', 'standard-io']).flatMap(family => /** @type {const} */ (['light', 'dark']).map(theme => ({
    family, theme, persistedAfterReload: true, scoreContrast: 7, feedbackContrast: 7,
  })));
  assert.doesNotThrow(() => assertCodingReviewerThemes(evidence));
  for (const [index, entry] of evidence.entries()) {
    assert.throws(() => assertCodingReviewerThemes(evidence.filter((_, key) => key !== index)), /themes/);
    assert.throws(() => assertCodingReviewerThemes([...evidence, entry]), /themes/);
    assert.throws(() => assertCodingReviewerThemes(evidence.map((value, key) => key === index ? { ...value, persistedAfterReload: false } : value)), /Reviewer/);
    for (const field of /** @type {const} */ (['scoreContrast', 'feedbackContrast'])) {
      for (const ratio of [1.1, NaN, Infinity, 22]) assert.throws(() => assertCodingReviewerThemes(evidence.map((value, key) => key === index ? { ...value, [field]: ratio } : value)), /Reviewer/);
    }
  }
});

test('B3 reviewer selection requires each locale, matching panels, reload identity and no academic mutation', () => {
  const evidence = /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
    family, locale, closedLabelMatchesQueue: true, keyboardSelectionMatchesTarget: true,
    frozenSourceMatchesTarget: true, gradingScoreMatchesTarget: true, reloadPreservesTarget: true,
    returnRestoresOriginal: true, academicSnapshotsUnchanged: true,
  })));
  assert.doesNotThrow(() => assertCodingReviewerSelection(evidence));
  for (const [index, entry] of evidence.entries()) {
    assert.throws(() => assertCodingReviewerSelection(evidence.filter((_, key) => key !== index)), /selection/);
    assert.throws(() => assertCodingReviewerSelection([...evidence, entry]), /selection/);
    assert.throws(() => assertCodingReviewerSelection(evidence.map((value, key) => key === index ? { ...value, locale: 'pt-BR' } : { ...value, locale: 'en-US' })), /Reviewer/);
    for (const field of /** @type {const} */ (['closedLabelMatchesQueue', 'keyboardSelectionMatchesTarget', 'frozenSourceMatchesTarget', 'gradingScoreMatchesTarget', 'reloadPreservesTarget', 'returnRestoresOriginal', 'academicSnapshotsUnchanged'])) {
      assert.throws(() => assertCodingReviewerSelection(evidence.map((value, key) => key === index ? { ...value, [field]: false } : value)), /Reviewer/);
      assert.throws(() => assertCodingReviewerSelection(evidence.map((value, key) => key === index ? { ...value, [field]: undefined } : value)), /Reviewer/);
    }
  }
});
