// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assertCodingBasicGradebook } from './coding-basic-gradebook-contracts.mts';

/** @type {readonly import('./coding-basic-gradebook-contracts.mts').CodingBasicGradebookEvidence[]} */
const complete = /** @type {const} */ (['function', 'standard-io']).flatMap(family =>
  /** @type {const} */ (['correct', 'incorrect']).flatMap(answer =>
    /** @type {const} */ (['withheld', 'released', 'refreshed', 'fresh-session', 'completed-course']).map(stage => ({
      family, answer, stage,
      instructorScoreUnits: answer === 'correct' ? 10_000 : 0, instructorMaxScoreUnits: 10_000,
      runtimeScoreUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
      runtimeMaxScoreUnits: stage === 'withheld' ? null : 10_000,
      projectionScoreUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
      projectionMaxScoreUnits: stage === 'withheld' ? null : 10_000,
      workspaceScoreUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
      coursePercentUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
      workspaceCoursePercentUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
      contributionCount: stage === 'withheld' ? 0 : stage === 'completed-course' ? 2 : 1,
      memberSessionVerified: true, enrollmentIdentityMatched: true, contributionIdentityMatched: true,
      feedbackMatched: true, uiScoreMatched: true, uiTotalMatched: true,
      practiceProjectionUnchanged: true, academicWrites: 0,
    }))));

test('basic gradebook accepts both independent correct/wrong families through every stage', () => {
  assert.doesNotThrow(() => assertCodingBasicGradebook(complete));
});

test('basic gradebook rejects missing, duplicated and unknown observation stages', () => {
  for (let index = 0; index < complete.length; index++) {
    assert.throws(() => assertCodingBasicGradebook(complete.filter((_, key) => key !== index)), /gradebook/i);
    assert.throws(() => assertCodingBasicGradebook([...complete, complete[index]]), /gradebook/i);
    assert.throws(() => assertCodingBasicGradebook(complete.map((row, key) => key === index ? { ...row, stage: 'unobserved' } : row)), /gradebook/i);
  }
  assert.throws(() => assertCodingBasicGradebook([]), /gradebook/i);
  for (const value of [undefined, null, {}, 'not-observed', [null]]) {
    assert.throws(() => assertCodingBasicGradebook(value), /gradebook/i);
  }
});

test('basic gradebook rejects numeric guesses, fractions and non-finite values', () => {
  for (const row of complete) for (const field of [
    'instructorScoreUnits', 'instructorMaxScoreUnits', 'runtimeScoreUnits', 'runtimeMaxScoreUnits',
    'projectionScoreUnits', 'projectionMaxScoreUnits', 'workspaceScoreUnits',
    'coursePercentUnits', 'workspaceCoursePercentUnits',
  ]) for (const value of [undefined, NaN, Infinity, -1, 0.5, '10000']) {
    assert.throws(() => assertCodingBasicGradebook(complete.map(valueRow => valueRow === row ? { ...row, [field]: value } : valueRow)), /gradebook/i);
  }
});

test('basic gradebook cannot mistake an absent result for a legitimate zero', () => {
  for (const row of complete.filter(row => row.stage !== 'withheld')) for (const field of [
    'runtimeScoreUnits', 'runtimeMaxScoreUnits', 'projectionScoreUnits', 'projectionMaxScoreUnits',
    'workspaceScoreUnits', 'coursePercentUnits', 'workspaceCoursePercentUnits',
  ]) assert.throws(() => assertCodingBasicGradebook(complete.map(value => value === row ? { ...row, [field]: null } : value)), /gradebook/i);
});

test('basic gradebook rejects wrong correct/incorrect scores and maxima', () => {
  for (const row of complete.filter(row => row.stage !== 'withheld')) for (const field of [
    'instructorScoreUnits', 'runtimeScoreUnits', 'projectionScoreUnits', 'workspaceScoreUnits',
    'coursePercentUnits', 'workspaceCoursePercentUnits',
  ]) assert.throws(() => assertCodingBasicGradebook(complete.map(value => value === row ? { ...row, [field]: row.answer === 'correct' ? 0 : 10_000 } : value)), /gradebook/i);
  for (const row of complete) for (const field of ['instructorMaxScoreUnits', 'runtimeMaxScoreUnits', 'projectionMaxScoreUnits']) {
    assert.throws(() => assertCodingBasicGradebook(complete.map(value => value === row ? { ...row, [field]: 100 } : value)), /gradebook/i);
  }
});

test('basic gradebook rejects withheld score, maximum or course contribution disclosures', () => {
  for (const row of complete.filter(row => row.stage === 'withheld')) for (const field of [
    'runtimeScoreUnits', 'runtimeMaxScoreUnits', 'projectionScoreUnits', 'projectionMaxScoreUnits',
    'workspaceScoreUnits', 'coursePercentUnits', 'workspaceCoursePercentUnits',
  ]) for (const score of [0, 10_000]) assert.throws(() => assertCodingBasicGradebook(complete.map(value => value === row ? { ...row, [field]: score } : value)), /gradebook/i);
});

test('basic gradebook requires real sessions, exact identities, feedback, UI and practice isolation', () => {
  for (const row of complete) for (const field of [
    'memberSessionVerified', 'enrollmentIdentityMatched', 'contributionIdentityMatched',
    'feedbackMatched', 'uiScoreMatched', 'uiTotalMatched', 'practiceProjectionUnchanged',
  ]) for (const value of [false, undefined, 'true']) {
    assert.throws(() => assertCodingBasicGradebook(complete.map(valueRow => valueRow === row ? { ...row, [field]: value } : valueRow)), /gradebook/i);
  }
  for (const row of complete) for (const academicWrites of [undefined, 1, NaN, -1]) {
    assert.throws(() => assertCodingBasicGradebook(complete.map(value => value === row ? { ...row, academicWrites } : value)), /gradebook/i);
  }
});

test('basic gradebook requires contributions and both completed-course assessments exactly once', () => {
  for (const row of complete) for (const contributionCount of [-1, NaN, undefined, 0.5, 3]) {
    assert.throws(() => assertCodingBasicGradebook(complete.map(value => value === row ? { ...row, contributionCount } : value)), /gradebook/i);
  }
  for (const row of complete.filter(row => row.stage === 'withheld')) {
    assert.throws(() => assertCodingBasicGradebook(complete.map(value => value === row ? { ...row, contributionCount: 1 } : value)), /gradebook/i);
  }
  for (const row of complete.filter(row => row.stage !== 'withheld')) {
    assert.throws(() => assertCodingBasicGradebook(complete.map(value => value === row ? { ...row, contributionCount: 0 } : value)), /gradebook/i);
  }
  for (const row of complete.filter(row => row.stage === 'completed-course')) {
    assert.throws(() => assertCodingBasicGradebook(complete.map(value => value === row ? { ...row, contributionCount: 1 } : value)), /gradebook/i);
  }
});
