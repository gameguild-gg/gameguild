// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CODING_FEEDBACK_THEMES, CODING_DIAGNOSTIC_STATES, assertCodingDiagnosticEvidence, assertCodingReviewFeedbackEvidence } from './coding-feedback-contracts.mts';

/** @type {readonly import('./coding-feedback-contracts.mts').CodingDiagnosticEvidence[]} */
const diagnostics = /** @type {const} */ (['function', 'standard-io']).flatMap(family =>
  CODING_FEEDBACK_THEMES.flatMap(theme => CODING_DIAGNOSTIC_STATES.map(state => ({ family, theme, state, contrastRatio: 7 }))));
/** @type {readonly import('./coding-feedback-contracts.mts').CodingReviewFeedbackEvidence[]} */
const reviews = /** @type {const} */ (['function', 'standard-io']).map(family => ({ family,
  unchangedStarterIdentified: true, changedResponseNoteAbsent: true, frozenSourceReadOnly: true }));

test('B2 diagnostics require every family, theme and state independently', () => {
  assert.doesNotThrow(() => assertCodingDiagnosticEvidence(diagnostics));
  for (const value of diagnostics) {
    assert.throws(() => assertCodingDiagnosticEvidence(diagnostics.filter(entry => entry !== value)), /diagnostic/);
    assert.throws(() => assertCodingDiagnosticEvidence([...diagnostics, value]), /diagnostic/);
    for (const contrastRatio of [0, 1.9, 4.49, NaN, Infinity, 22]) {
      assert.throws(() => assertCodingDiagnosticEvidence(diagnostics.map(entry => entry === value ? { ...value, contrastRatio } : entry)), /contrast/);
    }
  }
  assert.throws(() => assertCodingDiagnosticEvidence(diagnostics.map(entry => ({ ...entry, theme: 'light' }))), /contrast/);
  assert.throws(() => assertCodingDiagnosticEvidence(diagnostics.map(entry => ({ ...entry, state: 'passed' }))), /contrast/);
});

test('B2 review refuses missing, duplicate or false frozen-code observations', () => {
  assert.doesNotThrow(() => assertCodingReviewFeedbackEvidence(reviews));
  assert.throws(() => assertCodingReviewFeedbackEvidence([]), /review/);
  assert.throws(() => assertCodingReviewFeedbackEvidence([reviews[0], reviews[0]]), /Frozen review/);
  for (const key of /** @type {const} */ (['unchangedStarterIdentified', 'changedResponseNoteAbsent', 'frozenSourceReadOnly'])) {
    for (const value of reviews) {
      assert.throws(() => assertCodingReviewFeedbackEvidence(reviews.map(entry => entry === value ? { ...entry, [key]: false } : entry)), /Frozen review/);
    }
  }
});
