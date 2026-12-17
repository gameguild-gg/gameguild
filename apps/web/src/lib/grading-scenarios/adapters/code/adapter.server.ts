import 'server-only';

import type { GradingScenarioAdapter, GradingScenarioAdapterSummary } from '../../contracts';
import { CODE_CHECKPOINTS, CODE_SCENARIO_KEY, CODE_TARGETS, requireCodeScenario } from './contracts';
import { checkCodeBrowserAssets, connectCodePersona } from './api.server';
import { codeScenarioState, createCodeScenarioLifecycle } from './lifecycle.server';
import { createCodeScenarioStore } from './storage.server';
import { setCodeStaffReview } from './staff-review.server';

export function codeScenarioSummary(): GradingScenarioAdapterSummary {
  return {
    key: 'code', title: 'Coding grading', targetLabel: 'exercise', targetLabelPlural: 'exercises', defaultScenarioKey: CODE_SCENARIO_KEY,
    checkpoints: CODE_CHECKPOINTS.filter((checkpoint) => checkpoint !== 'empty'),
    operations: [
      { key: 'revoke-staff-review', label: 'Revoke staff review', checkpoint: 'learner-ready' },
      { key: 'restore-staff-review', label: 'Restore staff review', checkpoint: 'learner-ready' },
    ],
    scenarios: [{ key: CODE_SCENARIO_KEY, title: 'Basic coding: function and input/output', subject: 'individual', targets: CODE_TARGETS.map((key) => ({
      key, title: `Addition ${key}`, kind: 'coding-assignment', workflow: ['AutomatedReview', 'InstructorReview'], capability: key,
      validationCaseId: key === 'function' ? 'UX05-B-function-capture-retry' : 'UX05-B-standard-io-capture-retry', maxCheckpoint: 'learner-ready', reviewProvider: null,
    })) }],
    capabilityCatalog: CODE_TARGETS.map((key) => ({ id: `UX05-B-${key}-capture-retry`, suite: 'core-coding', capability: key, automation: 'browser-and-api', requirement: 'Exact frozen submission and idempotent acknowledgement', status: 'partial', owner: 'coding', reason: 'Recorded actual-host candidate; canonical promotion and shared lab browser qualification remain separate.', tracking: 'CORE-DELIVERY.md', targetKey: key })),
  };
}

const lifecycle = createCodeScenarioLifecycle({ store: createCodeScenarioStore(), connect: connectCodePersona,
  connectAccessTenant: (manifest, key) => connectCodePersona(manifest, key, false, 'access-tenant'), setStaffReview: setCodeStaffReview, checkAssets: checkCodeBrowserAssets });

export const codeGradingScenarioAdapter: GradingScenarioAdapter = {
  summary: codeScenarioSummary,
  prepare: lifecycle.prepare,
  verify: (key) => lifecycle.verify(key),
  reset: (key) => lifecycle.reset(key),
  operate: (key, operation, webBaseUrl) => {
    requireCodeScenario(key);
    if (operation !== 'revoke-staff-review' && operation !== 'restore-staff-review') throw new TypeError('Unknown Code scenario operation.');
    return lifecycle.setStaffReviewAccess({ scenarioKey: CODE_SCENARIO_KEY, enabled: operation === 'restore-staff-review' }, webBaseUrl);
  },
  async inspect(key) {
    requireCodeScenario(key);
    try { return await lifecycle.inspect(key); }
    catch (error) { return codeScenarioState(null, [], null, error instanceof Error ? error.message : 'The Code manifest could not be read.'); }
  },
};
