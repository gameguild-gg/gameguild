import type { CodingValidationExecutionIdentity } from './coding-validation-orchestration-contracts.mts';

export const CODING_OFFICIAL_IDENTITY_FIELDS = [
  'snapshot-schema', 'content-type', 'adapter-key', 'adapter-version', 'handler-key', 'handler-version',
  'definition-type', 'definition-version', 'definition-family', 'response-schema', 'response-content-type',
  'payload-schema', 'toolchain-version', 'toolchain-abi', 'toolchain-digest', 'runtime',
] as const;

export const CODING_PARITY_PROJECT = 'apps/api/tests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests';
export const CODING_PARITY_TEST_FILES = [
  'src/lib/coding-assignment/code-contract-parity.test.ts',
  'src/lib/coding-assignment/coding-publication.test.ts',
] as const;
export const CODING_PARITY_BUILD_ARGS = ['build', `${CODING_PARITY_PROJECT}/GameGuild.Learning.Assessments.CodeAdapter.UnitTests.csproj`,
  '--no-restore', '-m:1', '-nr:false', '-warnaserror', '-p:UseSharedCompilation=false'] as const;
export const CODING_PARITY_TS_ARGS = ['--filter', '@game-guild/web', 'exec', 'vitest', 'run',
  ...CODING_PARITY_TEST_FILES, '--maxWorkers=1', '--reporter=json', '--outputFile=typescript.json'] as const;
export const CODING_PARITY_BACKEND_ARGS = ['test', `${CODING_PARITY_PROJECT}/GameGuild.Learning.Assessments.CodeAdapter.UnitTests.csproj`,
  '--no-restore', '--no-build', '-m:1', '-nr:false', '-warnaserror', '--logger', 'trx;LogFileName=backend.trx',
  '--results-directory', 'backend', '--', 'RunConfiguration.MaxCpuCount=1'] as const;

export const CODING_PARITY_SOURCE_PATHS = [
  'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml',
  'apps/web/package.json', 'apps/web/vitest.config.mts', 'apps/web/tsconfig.json',
  'apps/web/src/test/setup.ts', 'apps/web/src/test/server-only.ts',
  'packages/features/coding/package.json', 'packages/features/grading-adapter-code/package.json',
  'packages/features/grading/package.json',
  'apps/api/global.json', 'apps/api/Directory.Build.props', 'apps/api/Directory.Packages.props',
  'apps/web/node_modules/vitest/package.json', 'apps/web/node_modules/jsdom/package.json',
  'apps/web/scripts/coding-validation-parity-contracts.mts',
  'apps/web/scripts/coding-validation-parity-reports.mts',
  'apps/web/scripts/coding-validation-parity.mts',
  ...CODING_PARITY_TEST_FILES.map(path => `apps/web/${path}`),
  ...['types.ts', 'coding-surface-bridge.ts', 'execution-configuration.ts'].map(path => `apps/web/src/lib/coding-assignment/${path}`),
  ...['contracts.ts', 'schemas.ts', 'paths.ts', 'projection.ts', 'errors.ts', 'assessment-wire.ts',
    'authoring-publication.ts', 'authoring-draft.ts', 'authoring-draft-schema.ts', 'authoring-draft-contracts.ts',
    'native-function-support.ts', 'native-function-support-types.ts', 'index.ts'].map(path => `packages/features/coding/src/${path}`),
  ...['index.ts', 'adapter.ts', 'responses.ts', 'items.ts', 'delivery.ts', 'evaluation.ts',
    'allocation.ts', 'capabilities.ts', 'contracts.ts'].map(path => `packages/features/grading-adapter-code/src/${path}`),
  ...['index.ts', 'types.ts', 'values.ts', 'canonical-json.ts', 'assessment-type-adapter.ts',
    'execution-contracts.ts', 'capabilities.ts', 'config.ts', 'review-methods.ts', 'content-storage.ts']
    .map(path => `packages/features/grading/src/${path}`),
  'packages/features/coding/fixtures/coding-publication-cases.json',
  'packages/features/coding/fixtures/coding-authoring-drafts.json',
  'packages/features/coding/fixtures/coding-contract-cases.json',
  'packages/features/grading-adapter-code/fixtures/code-response-cases.json',
  'packages/features/grading-adapter-code/fixtures/code-adapter-cases.json',
  ...['CodeAssessmentTypeAdapter.cs', 'CodeRubricSnapshot.cs', 'CodeAssessmentContentExtensions.cs',
    'CodeProgramContentPublicationParticipant.cs', 'CodeProgramContentDeleteParticipant.cs', 'CodeGradingWorker.cs',
    'CodeAdapterModule.cs', 'GameGuild.Learning.Assessments.CodeAdapter.csproj']
    .map(path => `apps/api/Source/Modules/GameGuild.Learning.Assessments.CodeAdapter/${path}`),
  ...['CodingAssignmentContent.cs', 'CodingAssignmentContentValidator.cs', 'CodingAssignmentPath.cs',
    'CodingExecutionConfiguration.cs', 'CodingExecutionConfigurationValidator.cs', 'CodingEnvironment.cs',
    'CodingPublicationMetadata.cs', 'CodingPublicationMetadataValidator.cs', 'WorkspaceData.cs', 'TestFunctionData.cs',
    'GradingConfig.cs', 'Test.cs', 'TestSuite.cs', 'BundleFileMeta.cs']
    .map(path => `apps/api/Source/Modules/GameGuild.Learning.Courses/Models/CodingAssignmentContent/${path}`),
  ...['CodeAdapterArchitectureTests.cs', 'CodeExecutionConfigurationAdapterTests.cs', 'CodeExecutionOutcomeTests.cs',
    'CodeOfficialIdentityBoundaryTests.cs',
    'CodeGradingAdapterContractTests.cs', 'CodeGradingWorkerConfigurationTests.cs', 'CodeProgramContentPublicationParticipantTests.cs',
    'CodePublicationMetadataTests.cs', 'CodePublicationRevisionTests.cs', 'CodeRubricSnapshotTests.cs',
    'CodeSharedResponseContractTests.cs', 'GameGuild.Learning.Assessments.CodeAdapter.UnitTests.csproj']
    .map(path => `${CODING_PARITY_PROJECT}/${path}`),
  ...['GameGuild.Learning.Assessments.CodeAdapter.UnitTests.dll', 'GameGuild.Learning.Assessments.CodeAdapter.dll',
    'GameGuild.Learning.Courses.dll', 'GameGuild.Learning.Assessments.dll', 'GameGuild.SharedKernel.dll',
    'GameGuild.Learning.Assessments.CodeAdapter.UnitTests.deps.json',
    'GameGuild.Learning.Assessments.CodeAdapter.UnitTests.runtimeconfig.json']
    .map(path => `${CODING_PARITY_PROJECT}/bin/Debug/net10.0/${path}`),
  ...['Grading/Capabilities/AssessmentExecutionComponentResolver.cs', 'Grading/Capabilities/ReviewCapabilityRegistry.cs',
    'Grading/Contracts/GradingContractValidator.cs', 'Grading/Contracts/ExecutionContracts.cs',
    'Grading/Runtime/GradingExecutionOrchestrator.cs', 'Grading/Runtime/GradingRuntimeContracts.cs',
    'Grading/Persistence/AssessmentDefinitionRevisionReader.cs', 'Grading/Persistence/GradingEntities.cs',
    'Grading/Persistence/GradingPersistenceModelConfiguration.cs']
    .map(path => `apps/api/Source/Modules/GameGuild.Learning.Assessments/${path}`),
] as const;

export const CODING_PARITY_RESPONSE_IDS = {
  accepted: ['canonical-text', 'relative-path', 'workspace-alias', 'empty-delta'],
  definitionRejected: ['unknown-definition-type', 'unknown-definition-version', 'unknown-exercise-family'],
  identityRejected: ['unknown-envelope-version', 'unknown-content-type', 'unknown-payload-schema'],
  responseRejected: ['private-file', 'private-file-alias', 'readonly-file', 'unapproved-new-file', 'duplicate-aliases',
    'path-traversal', 'forged-score', 'non-text-encoding', 'missing-encoding', 'injected-file-field'],
} as const;

export interface CodingParityCommandObservation {
  readonly executable: string;
  readonly args: readonly string[];
  readonly exitCode: number | null;
  readonly signal: string | null;
  readonly interruption: 'abort' | 'timeout' | null;
}

export interface CodingParitySuiteObservation {
  readonly runner: 'vitest' | 'vstest';
  readonly reportSha256: string;
  readonly total: number;
  readonly passed: number;
  readonly failed: number;
  readonly skipped: number;
  readonly tests: readonly { readonly id: string; readonly name: string; readonly passed: boolean }[];
  readonly command: CodingParityCommandObservation;
}

export interface CodingParityEvidence extends Pick<CodingValidationExecutionIdentity, 'commit' | 'environment'> {
  readonly kind: 'actual-contract-coding-parity';
  readonly passed: boolean;
  readonly nextHost: false;
  readonly realApi: false;
  readonly actualRuntime: false;
  readonly officialGrading: false;
  readonly configuredHostContacted: false;
  readonly partialSelection: false;
  readonly cleanupComplete: boolean;
  readonly hashes: Readonly<Record<string, string>>;
  readonly initialHashes: Readonly<Record<string, string>>;
  readonly build: CodingParityCommandObservation;
  readonly suites: readonly CodingParitySuiteObservation[];
  readonly errors: readonly string[];
  readonly cleanupErrors: readonly string[];
}

export interface CodingParityProofOptions {
  readonly rootDirectory: string;
  readonly environment: CodingValidationExecutionIdentity['environment'];
  readonly signal?: AbortSignal;
}

export interface CodingParityProof {
  readonly run: () => Promise<CodingParityEvidence>;
  readonly close: () => Promise<void>;
}

export interface CodingParityCommandOptions {
  readonly executable: string;
  readonly args: readonly string[];
  readonly cwd: string;
  readonly logPath: string;
  readonly signal?: AbortSignal;
  readonly timeoutMs: number;
}

export interface CodingParityCommandResult extends CodingParityCommandObservation {
  readonly cleanupComplete: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function object(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new TypeError('Parity requires an object.');
  return value;
}
function list(value: unknown): readonly unknown[] {
  if (!Array.isArray(value)) throw new TypeError('Parity requires an array.');
  return value;
}
function sameStrings(actual: unknown, expected: readonly string[]): void {
  const values = list(actual);
  if (values.length !== expected.length || values.some((value, index) => value !== expected[index]))
    throw new TypeError('Parity requires the complete original command.');
}
function digest(value: unknown): void {
  if (typeof value !== 'string' || !/^[a-f\d]{64}$/.test(value)) throw new TypeError('Parity requires a SHA-256 identity.');
}
function command(value: unknown, executable: string, expected: readonly string[]): void {
  const entry = object(value);
  const args = list(entry.args).map(value => {
    if (typeof value !== 'string') throw new TypeError('Parity requires string arguments.');
    return value;
  });
  // Only the owned report destinations vary between actual executions.
  if (executable === 'pnpm' && args.at(-1)?.startsWith('--outputFile=') && args.at(-1)?.endsWith('/typescript.json'))
    args[args.length - 1] = '--outputFile=typescript.json';
  const resultsIndex = args.indexOf('--results-directory');
  if (resultsIndex !== -1 && args[resultsIndex + 1]?.endsWith('/backend')) args[resultsIndex + 1] = 'backend';
  sameStrings(args, expected);
  if (entry.executable !== executable || entry.exitCode !== 0 || entry.signal !== null || entry.interruption !== null)
    throw new TypeError('Parity requires a successful unsignalled original process.');
}

function requireTests(suite: Record<string, unknown>, runner: string, total: number,
  required: readonly string[], executable: string, args: readonly string[]): void {
  command(suite.command, executable, args);
  digest(suite.reportSha256);
  const tests = list(suite.tests).map(value => {
    const row = object(value);
    if (typeof row.id !== 'string' || !row.id.trim() || typeof row.name !== 'string' || !row.name.trim() || row.passed !== true)
      throw new TypeError('Parity requires every actual named test to pass.');
    return { id: row.id, name: row.name };
  });
  if (suite.runner !== runner || suite.total !== total || suite.passed !== total || suite.failed !== 0 || suite.skipped !== 0 ||
      tests.length !== total || new Set(tests.map(row => row.id)).size !== total ||
      required.some(name => tests.filter(row => row.name === name).length !== 1))
    throw new TypeError('Parity requires complete unique unskipped suites and all shared rows.');
}

export function assertCodingParityEvidence(value: unknown): void {
  const source = object(value);
  if (source.kind !== 'actual-contract-coding-parity' || source.passed !== true || source.cleanupComplete !== true ||
      ['nextHost', 'realApi', 'actualRuntime', 'officialGrading', 'configuredHostContacted', 'partialSelection'].some(key => source[key] !== false) ||
      list(source.errors).length || list(source.cleanupErrors).length)
    throw new TypeError('Parity cannot certify host/runtime/academic execution or ignore failures.');
  if (typeof source.commit !== 'string' || !/^[a-f\d]{40}$/.test(source.commit)) throw new TypeError('Parity requires the source commit.');
  const environment = object(source.environment);
  for (const key of ['webBaseUrl', 'apiBaseUrl']) {
    if (typeof environment[key] !== 'string') throw new TypeError('Parity requires configured local context.');
    const url = new URL(environment[key]);
    if (url.origin !== environment[key] || !['http:', 'https:'].includes(url.protocol) ||
        !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw new TypeError('Parity requires credential-free loopback origins.');
  }
  const hashes = object(source.hashes);
  const before = object(source.initialHashes);
  for (const group of [hashes, before]) {
    if (Object.keys(group).length !== CODING_PARITY_SOURCE_PATHS.length) throw new TypeError('Parity source identity is incomplete.');
    for (const path of CODING_PARITY_SOURCE_PATHS) {
      digest(group[path]);
      if (hashes[path] !== before[path]) throw new TypeError('Parity source changed during execution.');
    }
  }
  command(source.build, 'dotnet', CODING_PARITY_BUILD_ARGS);
  const suites = list(source.suites).map(object);
  if (suites.length !== 2) throw new TypeError('Parity requires both complete language suites.');
  const requiredTs: string[] = [];
  const requiredBackend: string[] = [];
  const backendPrefix = 'GameGuild.Learning.Assessments.CodeAdapter.Tests.';
  const specifications = [
    [CODING_PARITY_RESPONSE_IDS.accepted, 'CG-CONTRACT-PARITY-001: accepts ', ' with exact canonical text', 'SharedResponse_PreservesExactCanonicalText'],
    [CODING_PARITY_RESPONSE_IDS.definitionRejected, 'CG-CONTRACT-IDENTITY-001: rejects ', '', 'SharedDefinition_RejectsUnknownIdentity'],
    [CODING_PARITY_RESPONSE_IDS.identityRejected, 'CG-CONTRACT-IDENTITY-001: rejects ', '', 'SharedResponse_RejectsUnknownEnvelopeIdentity'],
    [CODING_PARITY_RESPONSE_IDS.responseRejected, 'CG-PROJECTION-PRIVATE-001: rejects ', '', 'SharedResponse_RejectsProtectedFilesAndInjectedValues'],
  ] as const;
  for (const family of ['function', 'standard-io']) {
    requiredBackend.push(`${backendPrefix}CodeOfficialIdentityBoundaryTests.OfficialSubmit_CanonicalIdentityFinalizesExactlyOneResult(family: "${family}")`);
    for (const field of CODING_OFFICIAL_IDENTITY_FIELDS)
      requiredBackend.push(`${backendPrefix}CodeOfficialIdentityBoundaryTests.OfficialSubmit_RejectsUnknownIdentityWithoutProducingGrade(family: "${family}", field: "${field}")`);
    for (const [ids, label, suffix, method] of specifications) for (const caseId of ids) {
      requiredTs.push(`shared ${family} response contract ${label}${caseId}${suffix}`);
      requiredBackend.push(`${backendPrefix}CodeSharedResponseContractTests.${method}(family: "${family}", caseId: "${caseId}")`);
    }
    requiredTs.push(`UX02-C: published coding wire parity WB-B: ${family} keeps its exact configuration through narrowing, projection and publication`,
      `UX02-C: published coding wire parity preserves ${family} problem, protected solutions and stable IDs`);
    for (const method of ['CodePublicationMetadataTests.SharedWireContract_RoundTripsProblemReferenceAndStableIdentities',
      'CodePublicationMetadataTests.FrozenDelivery_IncludesProblemButNoNestedPrivateCanary',
      'CodeExecutionConfigurationAdapterTests.ProjectionAndDelivery_PreserveExactExplicitConfigurationAndRedactOnlyProtectedData'])
      requiredBackend.push(`${backendPrefix}${method}(family: "${family}")`);
  }
  requiredTs.push('UX02-C: published coding wire parity WB-B: publishes a compiled draft without inventing grading or execution configuration');
  const ts = suites.find(suite => suite.runner === 'vitest');
  const backend = suites.find(suite => suite.runner === 'vstest');
  if (!ts || !backend) throw new TypeError('Parity cannot substitute one language suite for the other.');
  requireTests(ts, 'vitest', 72, requiredTs, 'pnpm', CODING_PARITY_TS_ARGS);
  requireTests(backend, 'vstest', 316, requiredBackend, 'dotnet', CODING_PARITY_BACKEND_ARGS);
}
