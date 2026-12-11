import type { CodingValidationFamily } from './coding-validation-contracts.mts';
import type { CodingValidationExecutionIdentity } from './coding-validation-orchestration-contracts.mts';

export interface CodingRuntimeValidationOptions {
  readonly environment: CodingValidationExecutionIdentity['environment'];
  readonly family?: CodingValidationFamily;
  readonly signal?: AbortSignal;
}

export interface CodingRuntimeTransactionObservation {
  readonly family: CodingValidationFamily;
  readonly change: 'family' | 'language' | 'starter';
  readonly impact: readonly string[];
  readonly reference: { readonly passed: number; readonly failed: number; readonly total: number };
  readonly incorrect: { readonly passed: number; readonly failed: number; readonly total: number };
  readonly pendingChanges: number;
  readonly cancelledChanges: number;
  readonly confirmedChanges: number;
  readonly cancelledDraftUnchanged: boolean;
  readonly initialChecksFresh: boolean;
  readonly cancelledChecksFresh: boolean;
  readonly confirmedChecksStale: boolean;
  readonly staleArticles: number;
  readonly confirmedPayloadMatches: boolean;
  readonly exactConfirmedDraft: boolean;
  readonly compilerRequestsDuringReview: number;
  readonly remainingWorkers: number;
}

export const CODING_RUNTIME_VALIDATION_CASE_IDS = [
  'UX04-B-function', 'UX04-B-standard-io', 'UX04-B-redacted-preview',
  'UX04-B-layout', 'UX04-B-build-failure', 'UX04-B-cancel',
] as const;

export const CODING_RUNTIME_SURFACE_PATHS = [
  'authoring-surface.tsx', 'authoring-types.ts', 'authoring-model.ts',
  'authoring-fields.tsx', 'authoring-problem.tsx', 'authoring-environment.tsx',
  'authoring-starter.tsx', 'authoring-tests.tsx', 'authoring-validation.tsx',
  'authoring-validation-results.tsx', 'authoring-learner-preview.tsx', 'authoring.css',
  'exercise-validation.ts', 'exercise-validation-types.ts', 'exercise-preparation.ts',
  'coding-surface.tsx', 'coding-workbench.tsx', 'workbench-session.ts', 'preview-runner.ts',
  'execution-plan.ts', 'runtime-session.ts', 'testing/exercise-validation-browser.tsx',
  'testing/exercise-validation-fixtures.ts',
] as const;
export const CODING_RUNTIME_SDK_BUILT_PATHS = [
  'createEmception.js', 'presets.js', 'worker-client.js', 'worker-entry.js', 'tool-runner.js',
] as const;
export const CODING_RUNTIME_SDK_SOURCE_PATHS = [
  'core/src/types.ts', 'core/src/worker-protocol.ts', 'core/src/runtime/worker-orchestrator.ts',
  'browser/src/createEmception.ts', 'browser/src/worker-client.ts',
  'browser/src/worker-entry.ts', 'browser/src/tool-runner.ts',
] as const;
export const CODING_RUNTIME_DRAFT_SOURCE_PATHS = [
  'authoring-draft.ts', 'authoring-draft-schema.ts', 'authoring-draft-contracts.ts',
] as const;

export const CODING_RUNTIME_SOURCE_PATHS = [
  ...CODING_RUNTIME_SURFACE_PATHS.map(path => `packages/features/coding-surface/src/${path}`),
  ...CODING_RUNTIME_SDK_BUILT_PATHS.map(path => `tools/emception/packages/browser/dist/${path}`),
  ...CODING_RUNTIME_SDK_SOURCE_PATHS.map(path => `tools/emception/packages/${path}`),
  ...CODING_RUNTIME_DRAFT_SOURCE_PATHS.map(path => `packages/features/coding/src/${path}`),
  'tools/emception/packages/core/dist/runtime/worker-orchestrator.js',
  'packages/features/coding/src/native-function-support.ts',
  'apps/web/public/emception/manifest.json',
  'apps/web/scripts/coding-surface-exercise-validation-e2e.mjs',
  'apps/web/scripts/coding-surface-fixture-build.mjs',
  'apps/web/scripts/coding-validation-runtime-contracts.mts',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function object(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new TypeError('Runtime source requires an object.');
  return value;
}
function list(value: unknown): readonly unknown[] {
  if (!Array.isArray(value)) throw new TypeError('Runtime source requires a complete array.');
  return value;
}
function hash(value: unknown): string {
  if (typeof value !== 'string' || !/^[a-f\d]{64}$/.test(value)) throw new TypeError('Runtime source requires SHA-256 identities.');
  return value;
}
function equal(value: unknown, expected: unknown): void {
  if (value !== expected) throw new TypeError('Runtime source observation does not satisfy its original oracle.');
}
function cases(value: unknown): void {
  const entries = list(value);
  if (entries.length !== CODING_RUNTIME_VALIDATION_CASE_IDS.length || new Set(entries).size !== entries.length ||
    CODING_RUNTIME_VALIDATION_CASE_IDS.some(id => !entries.includes(id))) throw new TypeError('Runtime source needs all six original cases.');
}
function origin(value: unknown): void {
  try {
    if (typeof value !== 'string') throw new TypeError();
    const url = new URL(value);
    if (url.origin !== value || !['http:', 'https:'].includes(url.protocol) ||
      !(url.hostname === 'localhost' || url.hostname.endsWith('.localhost') || url.hostname === '127.0.0.1' || url.hostname === '[::1]')) throw new TypeError();
  } catch { throw new TypeError('Runtime source requires a credential-free loopback origin.'); }
}
function rows(value: unknown, count: number): readonly Record<string, unknown>[] {
  const result = list(value).map(object);
  if (result.length !== count) throw new TypeError('Runtime source is missing required observations.');
  return result;
}
function one(entries: readonly Record<string, unknown>[], fields: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const matches = entries.filter(row => Object.entries(fields).every(([key, value]) => row[key] === value));
  const row = matches[0];
  if (matches.length !== 1 || !row) throw new TypeError('Runtime source observation is missing or duplicated.');
  return row;
}

export function normalizeCodingRuntimeHashes(value: unknown): Readonly<Record<string, string>> {
  const source = object(value);
  const result: Record<string, string> = {};
  for (const [field, paths, prefix] of [
    ['sourceHashes', CODING_RUNTIME_SURFACE_PATHS, 'packages/features/coding-surface/src/'],
    ['sdkBuiltHashes', CODING_RUNTIME_SDK_BUILT_PATHS, 'tools/emception/packages/browser/dist/'],
    ['sdkSourceHashes', CODING_RUNTIME_SDK_SOURCE_PATHS, 'tools/emception/packages/'],
    ['codingSourceHashes', CODING_RUNTIME_DRAFT_SOURCE_PATHS, 'packages/features/coding/src/'],
  ] as const) {
    const values = object(source[field]);
    for (const path of paths) result[prefix + path] = hash(values[path]);
  }
  for (const [field, path] of [
    ['orchestratorBuiltHash', 'tools/emception/packages/core/dist/runtime/worker-orchestrator.js'],
    ['sharedComposerHash', 'packages/features/coding/src/native-function-support.ts'],
    ['manifestHash', 'apps/web/public/emception/manifest.json'],
    ['harnessHash', 'apps/web/scripts/coding-surface-exercise-validation-e2e.mjs'],
    ['fixtureBuilderHash', 'apps/web/scripts/coding-surface-fixture-build.mjs'],
    ['runtimeContractHash', 'apps/web/scripts/coding-validation-runtime-contracts.mts'],
  ]) {
    if (!field || !path) throw new TypeError('Invalid runtime hash mapping.');
    result[path] = hash(source[field]);
  }
  return result;
}

export function assertCodingRuntimeValidationEvidence(value: unknown): void {
  const source = object(value);
  equal(source.kind, 'actual-runtime-coding-authoring-validation');
  for (const field of ['passed', 'productionComponent', 'actualRuntime', 'coldBrowserPerFamily', 'realMonaco', 'cleanupComplete']) equal(source[field], true);
  for (const field of ['nextHost', 'realApi', 'persisted', 'officialGrading', 'partialSelection', 'configuredHostContacted', 'compilerMemoryPlateau']) equal(source[field], false);
  if (typeof source.commit !== 'string' || !/^[a-f\d]{40}$/.test(source.commit)) throw new TypeError('Runtime source requires its full commit.');
  const environment = object(source.environment);
  origin(environment.webBaseUrl);
  origin(environment.apiBaseUrl);
  origin(source.runtimeOrigin);
  for (const field of ['errors', 'cleanupErrors', 'academicRequests']) equal(list(source[field]).length, 0);
  cases(source.requiredCases);
  cases(source.cases);
  const hashes = object(source.hashes);
  for (const [path, digest] of Object.entries(normalizeCodingRuntimeHashes(source))) equal(hash(hashes[path]), digest);

  const solutions = rows(source.solutionObservations, 4);
  const drafts = rows(source.draftObservations, 2);
  const executions = rows(source.observations, 2);
  const layouts = rows(source.layouts, 4);
  const transactions = rows(source.transactionObservations, 6);
  for (const family of ['function', 'standard-io']) {
    for (const role of ['reference', 'incorrect']) {
      const row = one(solutions, { family, role });
      equal(row.passed, role === 'reference' ? 2 : 0);
      equal(row.failed, role === 'reference' ? 0 : 2);
      equal(row.total, 2);
    }
    const draft = one(drafts, { family });
    for (const field of ['starterUnchanged', 'solutionsUnchanged', 'staleAfterEdit', 'previewScratchReset', 'noOfficialControls']) equal(draft[field], true);
    for (const field of ['publicPreviewPassed', 'publicPreviewTotal']) equal(draft[field], 1);
    for (const field of ['compilerAssetsBeforeExplicitRun', 'disposalWorkers']) equal(draft[field], 0);
    const execution = one(executions, { family });
    equal(execution.fullCases, 2);
    equal(execution.publicCases, 1);
    equal(execution.peakWorkers, 1);
    equal(execution.remainingWorkers, 0);
    equal(execution.protectedDataAbsentFromPreview, true);
    equal(execution.storageEntries, 0);
    for (const preview of [true, false]) equal(one(layouts, { family, preview }).width, 390);
    for (const change of ['family', 'language', 'starter']) {
      const row = one(transactions, { family, change });
      const impact = change === 'starter'
        ? ['Replace source in /home/user/main.cpp', 'Protected solutions remain unchanged']
        : [`${change === 'family' ? 2 : 0} tests removed`, '0 cases reconciled', '2 files to review'];
      const observedImpact = list(row.impact);
      equal(observedImpact.length, impact.length);
      impact.forEach((text, index) => equal(observedImpact[index], text));
      for (const role of ['reference', 'incorrect']) {
        const counts = object(row[role]);
        equal(counts.passed, role === 'reference' ? 2 : 0);
        equal(counts.failed, role === 'reference' ? 0 : 2);
        equal(counts.total, 2);
      }
      for (const field of ['cancelledDraftUnchanged', 'initialChecksFresh', 'cancelledChecksFresh',
        'confirmedChecksStale', 'confirmedPayloadMatches', 'exactConfirmedDraft']) equal(row[field], true);
      for (const field of ['pendingChanges', 'cancelledChanges', 'compilerRequestsDuringReview', 'remainingWorkers']) equal(row[field], 0);
      equal(row.confirmedChanges, 1);
      equal(row.staleArticles, 2);
    }
  }
  const cancellation = object(source.cancellation);
  equal(cancellation.family, 'function');
  equal(cancellation.previewOpenedAfterRuntimeDrained, true);
  equal(cancellation.remainingWorkers, 0);
  const buildFailure = object(source.buildFailure);
  equal(buildFailure.family, 'function');
  equal(buildFailure.compilationFailureVisible, true);
  equal(buildFailure.incorrectNotReported, true);
  equal(buildFailure.remainingWorkers, 0);
}
