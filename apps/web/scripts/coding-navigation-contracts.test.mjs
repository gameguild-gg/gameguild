// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CODING_NAVIGATION_LOCALES, CODING_ACCESS_ACTORS, CODING_ACCESS_OPERATIONS, CODING_ACCESS_UI_ROUTES, CODING_INACTIVE_ACCESS_OPERATIONS, assertCodingNavigationEvidence, assertCodingAccessEvidence, assertCodingReviewerThemes, assertCodingReviewerSelection, assertCodingReviewerViewport, assertCodingAccessUiEvidence, assertCodingInactiveEnrollment, assertCodingOtherTenant } from './coding-navigation-contracts.mts';

function tenantAccessFixture() {
  return {
    role: /** @type {const} */ ('Member'), tenantDiffers: true, tokenTenantMatches: true, browserSessionMatches: true,
    membershipIdentityMatches: true, positiveApiStatus: 200, originalRuntimeStatus: 200, academicSnapshotsUnchanged: true,
    learnerDefinition: { status: 403, redactedDenial: true, academicSnapshotsUnchanged: true },
    api: CODING_ACCESS_OPERATIONS.map(operation => ({ operation, status: 403, redactedDenial: true,
      instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, queueSnapshotUnchanged: true })),
    ui: CODING_NAVIGATION_LOCALES.flatMap(locale => [/** @type {const} */ ('activity'), ...CODING_ACCESS_UI_ROUTES].map(route => ({
      locale, route, status: route === 'activity' ? 200 : 403,
      denial: route === 'activity' ? /** @type {const} */ ('enrollment-required') : /** @type {const} */ ('forbidden'),
      destinationRetained: true, denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true,
      noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
    }))),
  };
}

test('B3 other-tenant proof cannot omit protected UI, learner definitions or the post-release contrast', () => {
  const phase = tenantAccessFixture();
  const evidence = /** @type {const} */ (['function', 'standard-io']).map(family => ({
    ...structuredClone(phase), family,
    aggregates: /** @type {const} */ (['dashboard', 'workspace', 'course-progress', 'search', 'tasks']).map(operation => ({ operation, status: operation === 'workspace' || operation === 'course-progress' ? 404 : 200, scoped: true })),
    homeEmptyStateVisible: true, homeDocumentRedacted: true, courseContentGated: true,
    postRelease: [{ ...structuredClone(phase), originalResultReleased: true }],
  }));
  assert.doesNotThrow(() => assertCodingOtherTenant(evidence));
  for (const [index, row] of evidence.entries()) {
    const replace = (/** @type {Partial<typeof row>} */ patch) => evidence.map((entry, key) => key === index ? { ...entry, ...patch } : entry);
    for (const field of /** @type {const} */ (['ui', 'learnerDefinition', 'postRelease'])) {
      const missing = structuredClone(evidence); Reflect.deleteProperty(missing[index], field);
      assert.throws(() => assertCodingOtherTenant(missing), /other-tenant/i);
    }
    for (const postRelease of [[], [...row.postRelease, row.postRelease[0]]]) {
      assert.throws(() => assertCodingOtherTenant(replace({ postRelease })), /other-tenant/i);
    }
    for (const afterRelease of [false, true]) {
      const current = afterRelease ? row.postRelease[0] : row;
      const patched = (/** @type {Partial<typeof current>} */ patch) => afterRelease
        ? replace({ postRelease: [{ ...row.postRelease[0], ...patch }] }) : replace(patch);
      for (const field of /** @type {const} */ (['tenantDiffers', 'tokenTenantMatches', 'browserSessionMatches', 'membershipIdentityMatches', 'academicSnapshotsUnchanged'])) {
        assert.throws(() => assertCodingOtherTenant(patched({ [field]: false })), /other-tenant/i);
      }
      for (const status of [200, 400, 401, 404, 409, 500, NaN, Infinity]) {
        assert.throws(() => assertCodingOtherTenant(patched({ learnerDefinition: { ...current.learnerDefinition, status } })), /other-tenant/i);
        assert.throws(() => assertCodingOtherTenant(patched({ api: current.api.map(value => ({ ...value, status })) })), /other-tenant/i);
      }
      for (const field of /** @type {const} */ (['redactedDenial', 'academicSnapshotsUnchanged'])) {
        assert.throws(() => assertCodingOtherTenant(patched({ learnerDefinition: { ...current.learnerDefinition, [field]: false } })), /other-tenant/i);
      }
      assert.throws(() => assertCodingOtherTenant(patched({ api: current.api.slice(1) })), /other-tenant/i);
      for (const [uiIndex, denial] of current.ui.entries()) {
        assert.throws(() => assertCodingOtherTenant(patched({ ui: current.ui.filter((_, key) => key !== uiIndex) })), /other-tenant/i);
        assert.throws(() => assertCodingOtherTenant(patched({ ui: current.ui.map((value, key) => key === (uiIndex + 1) % current.ui.length ? denial : value) })), /other-tenant/i);
        for (const status of [400, 401, 404, 500]) {
          assert.throws(() => assertCodingOtherTenant(patched({ ui: current.ui.map((value, key) => key === uiIndex ? { ...value, status } : value) })), /other-tenant/i);
        }
        for (const field of /** @type {const} */ (['destinationRetained', 'denialVisible', 'privateDataAbsent', 'privateControlsAbsent', 'noRuntimeWorkers', 'academicSnapshotsUnchanged'])) {
          assert.throws(() => assertCodingOtherTenant(patched({ ui: current.ui.map((value, key) => key === uiIndex ? { ...value, [field]: false } : value) })), /other-tenant/i);
        }
      }
    }
    assert.throws(() => assertCodingOtherTenant(replace({ postRelease: [{ ...row.postRelease[0], originalResultReleased: false }] })), /other-tenant/i);
  }
});

test('B3 other-tenant observations require isolated learner aggregates and inspected empty home output', () => {
  const evidence = /** @type {const} */ (['function', 'standard-io']).map(family => ({
    family, role: /** @type {const} */ ('Member'), tenantDiffers: true, tokenTenantMatches: true, browserSessionMatches: true,
    membershipIdentityMatches: true, positiveApiStatus: 200, originalRuntimeStatus: 200, academicSnapshotsUnchanged: true,
    api: CODING_ACCESS_OPERATIONS.map(operation => ({ operation, status: 403, redactedDenial: true,
      instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, queueSnapshotUnchanged: true })),
    aggregates: /** @type {const} */ (['dashboard', 'workspace', 'course-progress', 'search', 'tasks']).map(operation => ({ operation, status: operation === 'workspace' || operation === 'course-progress' ? 404 : 200, scoped: true })),
    homeEmptyStateVisible: true, homeDocumentRedacted: true, courseContentGated: true,
    learnerDefinition: tenantAccessFixture().learnerDefinition, ui: tenantAccessFixture().ui,
    postRelease: [{ ...tenantAccessFixture(), originalResultReleased: true }],
  }));
  assert.doesNotThrow(() => assertCodingOtherTenant(evidence));
  for (const [index, row] of evidence.entries()) {
    const replace = (/** @type {Partial<typeof row>} */ patch) => evidence.map((entry, key) => key === index ? { ...entry, ...patch } : entry);
    for (const field of /** @type {const} */ (['aggregates', 'homeEmptyStateVisible', 'homeDocumentRedacted', 'courseContentGated'])) {
      const missing = structuredClone(evidence); Reflect.deleteProperty(missing[index], field);
      assert.throws(() => assertCodingOtherTenant(missing), /aggregate|home/i);
      assert.throws(() => assertCodingOtherTenant(replace({ [field]: false })), /aggregate|home/i);
    }
    for (const [readIndex, read] of row.aggregates.entries()) {
      assert.throws(() => assertCodingOtherTenant(replace({ aggregates: row.aggregates.filter((_, key) => key !== readIndex) })), /aggregate/i);
      assert.throws(() => assertCodingOtherTenant(replace({ aggregates: row.aggregates.map((value, key) => key === (readIndex + 1) % row.aggregates.length ? read : value) })), /aggregate/i);
      for (const status of [200, 400, 401, 403, 404, 500, NaN, Infinity].filter(value => value !== read.status)) {
        assert.throws(() => assertCodingOtherTenant(replace({ aggregates: row.aggregates.map((value, key) => key === readIndex ? { ...value, status } : value) })), /aggregate/i);
      }
      assert.throws(() => assertCodingOtherTenant(replace({ aggregates: row.aggregates.map((value, key) => key === readIndex ? { ...value, scoped: false } : value) })), /aggregate/i);
    }
  }
});

test('B3 other-tenant evidence requires independent real identity and every actual authorization denial', () => {
  const evidence = /** @type {const} */ (['function', 'standard-io']).map(family => ({
    family, role: /** @type {const} */ ('Member'), tenantDiffers: true, tokenTenantMatches: true, browserSessionMatches: true,
    membershipIdentityMatches: true, positiveApiStatus: 200, originalRuntimeStatus: 200, academicSnapshotsUnchanged: true,
    aggregates: /** @type {const} */ (['dashboard', 'workspace', 'course-progress', 'search', 'tasks']).map(operation => ({ operation, status: operation === 'workspace' || operation === 'course-progress' ? 404 : 200, scoped: true })),
    homeEmptyStateVisible: true, homeDocumentRedacted: true, courseContentGated: true,
    learnerDefinition: tenantAccessFixture().learnerDefinition, ui: tenantAccessFixture().ui,
    postRelease: [{ ...tenantAccessFixture(), originalResultReleased: true }],
    api: CODING_ACCESS_OPERATIONS.map(operation => ({ operation, status: 403, redactedDenial: true,
      instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, queueSnapshotUnchanged: true })),
  }));
  assert.doesNotThrow(() => assertCodingOtherTenant(evidence));
  assert.throws(() => assertCodingOtherTenant([]), /other-tenant/i);
  for (const [index, row] of evidence.entries()) {
    const replace = (/** @type {Partial<typeof row>} */ patch) => evidence.map((entry, key) => key === index ? { ...entry, ...patch } : entry);
    assert.throws(() => assertCodingOtherTenant([row]), /other-tenant/i);
    assert.throws(() => assertCodingOtherTenant([row, row]), /other-tenant/i);
    for (const field of /** @type {const} */ (['role', 'tenantDiffers', 'tokenTenantMatches', 'browserSessionMatches', 'membershipIdentityMatches', 'positiveApiStatus', 'originalRuntimeStatus', 'academicSnapshotsUnchanged'])) {
      const missing = structuredClone(evidence); Reflect.deleteProperty(missing[index], field);
      assert.throws(() => assertCodingOtherTenant(missing), /other-tenant/i);
      assert.throws(() => assertCodingOtherTenant(replace({ [field]: false })), /other-tenant/i);
    }
    for (const [apiIndex, denial] of row.api.entries()) {
      assert.throws(() => assertCodingOtherTenant(replace({ api: row.api.filter((_, key) => key !== apiIndex) })), /other-tenant/i);
      assert.throws(() => assertCodingOtherTenant(replace({ api: row.api.map((value, key) => key === (apiIndex + 1) % row.api.length ? denial : value) })), /other-tenant/i);
      for (const status of [200, 400, 401, 404, 409, 500, NaN, Infinity]) assert.throws(() => assertCodingOtherTenant(replace({ api: row.api.map((value, key) => key === apiIndex ? { ...value, status } : value) })), /other-tenant/i);
      for (const field of /** @type {const} */ (['redactedDenial', 'instructorSnapshotUnchanged', 'learnerSnapshotUnchanged', 'queueSnapshotUnchanged'])) {
        for (const invalid of [false, undefined]) assert.throws(() => assertCodingOtherTenant(replace({ api: row.api.map((value, key) => key === apiIndex ? { ...value, [field]: invalid } : value) })), /other-tenant/i);
      }
    }
  }
});

/** @returns {import('./coding-navigation-contracts.mts').CodingReviewerViewportEvidence[]} */
export function reviewerViewportFixture() {
  return /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
    family, locale, width: /** @type {const} */ (390), height: /** @type {const} */ (844),
    controlsContained: true, controlsHitTested: true, frozenSourceReachable: true, idleOutputReachable: true,
    keyboardSelectionMatchesTarget: true, reloadPreservesTarget: true, returnRestoresOriginal: true,
    wideContextRestored: true, academicSnapshotsUnchanged: true,
  })));
}

test('B3 reviewer viewport requires both families/locales, exact narrow dimensions and unchanged context', () => {
  const evidence = reviewerViewportFixture();
  assert.doesNotThrow(() => assertCodingReviewerViewport(evidence));
  assert.throws(() => assertCodingReviewerViewport([]), /viewport/);
  for (const [index, row] of evidence.entries()) {
    assert.throws(() => assertCodingReviewerViewport(evidence.filter((_, key) => key !== index)), /viewport/);
    assert.throws(() => assertCodingReviewerViewport([...evidence, row]), /viewport/);
    assert.throws(() => assertCodingReviewerViewport(evidence.map((entry, key) => key === index ? { ...entry, locale: entry.locale === 'en-US' ? 'pt-BR' : 'en-US' } : entry)), /viewport/);
    for (const field of /** @type {const} */ (['width', 'height', 'controlsContained', 'controlsHitTested', 'frozenSourceReachable', 'idleOutputReachable', 'keyboardSelectionMatchesTarget', 'reloadPreservesTarget', 'returnRestoresOriginal', 'wideContextRestored', 'academicSnapshotsUnchanged'])) {
      const missing = structuredClone(evidence);
      Reflect.deleteProperty(missing[index], field);
      assert.throws(() => assertCodingReviewerViewport(missing), /viewport/);
      assert.throws(() => assertCodingReviewerViewport(evidence.map((entry, key) => key === index ? { ...entry, [field]: false } : entry)), /viewport/);
    }
  }
});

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

test('B3 inactive enrollment requires both enrollment sources, exact denials and same-identity recovery', () => {
  const evidence = /** @type {const} */ (['function', 'standard-io']).map(family => ({
    family, sameActorAndTenant: true, activeBefore: true, canonicalPaused: true, courseMembershipRemoved: true,
    learningCapabilityDenied: true, restoredActive: true, membershipIdentityPreserved: true, academicSnapshotsUnchanged: true,
    api: CODING_INACTIVE_ACCESS_OPERATIONS.map(operation => ({ operation, status: 403, redactedDenial: true, academicSnapshotsUnchanged: true })),
    ui: accessUiFixture().filter(row => row.actor === 'outsider' && row.family === family),
  }));
  assert.doesNotThrow(() => assertCodingInactiveEnrollment(evidence));
  assert.throws(() => assertCodingInactiveEnrollment([]), /inactive/i);
  for (const [index, row] of evidence.entries()) {
    const replace = (/** @type {Partial<typeof row>} */ patch) => evidence.map((entry, key) => key === index ? { ...entry, ...patch } : entry);
    assert.throws(() => assertCodingInactiveEnrollment(evidence.slice(index, index + 1)), /inactive/i);
    assert.throws(() => assertCodingInactiveEnrollment(replace({ family: index === 0 ? 'standard-io' : 'function' })), /inactive/i);
    for (const field of /** @type {const} */ (['sameActorAndTenant', 'activeBefore', 'canonicalPaused', 'courseMembershipRemoved', 'learningCapabilityDenied', 'restoredActive', 'membershipIdentityPreserved', 'academicSnapshotsUnchanged'])) {
      for (const invalid of [false, undefined]) assert.throws(() => assertCodingInactiveEnrollment(replace({ [field]: invalid })), /inactive/i);
    }
    for (const [apiIndex, denial] of row.api.entries()) {
      assert.throws(() => assertCodingInactiveEnrollment(replace({ api: row.api.filter((_, key) => key !== apiIndex) })), /inactive/i);
      assert.throws(() => assertCodingInactiveEnrollment(replace({ api: row.api.map((value, key) => key === (apiIndex + 1) % row.api.length ? denial : value) })), /inactive/i);
      for (const status of [200, 400, 401, 404, 409, 500, NaN, Infinity]) assert.throws(() => assertCodingInactiveEnrollment(replace({ api: row.api.map((value, key) => key === apiIndex ? { ...value, status } : value) })), /inactive/i);
      for (const field of /** @type {const} */ (['redactedDenial', 'academicSnapshotsUnchanged'])) assert.throws(() => assertCodingInactiveEnrollment(replace({ api: row.api.map((value, key) => key === apiIndex ? { ...value, [field]: false } : value) })), /inactive/i);
    }
    for (const [uiIndex, denial] of row.ui.entries()) {
      assert.throws(() => assertCodingInactiveEnrollment(replace({ ui: row.ui.filter((_, key) => key !== uiIndex) })), /inactive/i);
      assert.throws(() => assertCodingInactiveEnrollment(replace({ ui: row.ui.map((value, key) => key === (uiIndex + 1) % row.ui.length ? denial : value) })), /inactive/i);
      for (const status of [302, 400, 401, 404, 500, NaN]) assert.throws(() => assertCodingInactiveEnrollment(replace({ ui: row.ui.map((value, key) => key === uiIndex ? { ...value, status } : value) })), /inactive/i);
      for (const field of /** @type {const} */ (['destinationRetained', 'denialVisible', 'privateDataAbsent', 'privateControlsAbsent', 'noRuntimeWorkers', 'academicSnapshotsUnchanged'])) assert.throws(() => assertCodingInactiveEnrollment(replace({ ui: row.ui.map((value, key) => key === uiIndex ? { ...value, [field]: false } : value) })), /inactive/i);
      assert.throws(() => assertCodingInactiveEnrollment(replace({ ui: row.ui.map((value, key) => key === uiIndex ? { ...value, denial: /** @type {const} */ ('forbidden') === denial.denial ? /** @type {const} */ ('enrollment-required') : /** @type {const} */ ('forbidden') } : value) })), /inactive/i);
    }
  }
});
