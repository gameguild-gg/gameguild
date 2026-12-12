import type { CodingParityCommandResult } from './coding-validation-parity-contracts.mts';
import type { CodingValidationExecutionIdentity } from './coding-validation-orchestration-contracts.mts';
import { CODING_RUNTIME_SOURCE_PATHS } from './coding-validation-runtime-contracts.mts';

export const CODING_CONSUMER_SDK_FILES = {
  core: ['async-directory-removal', 'boot-handshake', 'build-resolver', 'cancellation', 'clang-query',
    'compile-argv', 'directory-removal', 'doctest-parse', 'engine-handlers', 'engine-stdio', 'feature-guards',
    'filesystem-capabilities', 'program-start', 'request-correlator', 'rpc-channel', 'seed', 'stdin',
    'store-memory', 'tool-result', 'ui-adapters', 'ui-config', 'worker-orchestrator', 'workspace-overlay',
    'workspace-transfer', 'zip'],
  browser: ['boot-lifecycle', 'canvas-imports', 'canvas-wasi', 'canvas', 'execution',
    'facade', 'lazyfs-archive', 'leak-observer', 'lifecycle-proof', 'manifest-entry', 'manifest', 'node-tool',
    'program-start', 'shell-lifecycle', 'stdin-wasi', 'stdin', 'subprocess-shim', 'tty-bridge', 'vfsfs'],
  ide: ['ide-extensions', 'ide-terminal', 'ide-types', 'ide-utils', 'ide-workspace-state', 'native-demo-contract'],
} as const;
export const CODING_CONSUMER_UNEXECUTED_PROBES = [{
  file: 'tools/emception/packages/browser/tests/facade.smoke.test.mjs',
  status: 'not-run', reason: 'Independent SDK browser opt-in, not a Node unit or coding-core consumer gate.',
}] as const;
export const CODING_CONSUMER_UI_FILES = ['public-api.test.ts', 'components/test-discovery.test.ts',
  'components/TestResultsPanel.test.tsx', 'components/CodingAssessmentEditor.test.tsx',
  'assessment/plan.test.ts', 'assessment/presets.test.ts', 'assessment/session.test.ts'] as const;
export const CODING_CONSUMER_NEIGHBOR_FILES = [
  'apps/web/scripts/coding-cycle-toolchain-support.test.mjs',
  'apps/web/scripts/coding-cycle-editor-support.test.mjs',
  'apps/web/scripts/coding-cycle-web-runtime.test.mjs',
  'scripts/ci/tests/classify-release-changes.test.mjs',
  'scripts/ci/tests/pr-required-gate.test.mjs',
] as const;
export const CODING_CONSUMER_SUITES = ['core', 'browser', 'ide', 'ui', 'imports', 'neighbors', 'native'] as const;
export type CodingConsumerSuiteKey = typeof CODING_CONSUMER_SUITES[number];

export const CODING_CONSUMER_TEST_FILES: Readonly<Record<CodingConsumerSuiteKey, readonly string[]>> = {
  core: CODING_CONSUMER_SDK_FILES.core.map(name => `tools/emception/packages/core/tests/${name}.test.mjs`),
  browser: CODING_CONSUMER_SDK_FILES.browser.map(name => `tools/emception/packages/browser/tests/${name}.test.mjs`),
  ide: CODING_CONSUMER_SDK_FILES.ide.map(name => `tools/emception/packages/ide/tests/${name}.test.mjs`),
  ui: CODING_CONSUMER_UI_FILES.map(name => `packages/infrastructure/ui-emception/src/${name}`),
  imports: ['packages/features/grading-executor-code/tests/consumer-contracts.test.mts'],
  neighbors: CODING_CONSUMER_NEIGHBOR_FILES,
  native: ['packages/features/grading-executor-code/tests/runtime-extraction.test.mts'],
};

export interface CodingConsumerTestObservation {
  readonly id: string;
  readonly file: string;
  readonly name: string;
  readonly passed: boolean;
}
export interface CodingConsumerSuiteObservation {
  readonly key: CodingConsumerSuiteKey;
  readonly runner: 'node' | 'jest';
  readonly reportSha256: string;
  readonly total: number;
  readonly passed: number;
  readonly failed: number;
  readonly skipped: number;
  readonly cancelled: number;
  readonly todo: number;
  readonly tests: readonly CodingConsumerTestObservation[];
  readonly command: CodingParityCommandResult;
}
export interface CodingConsumerEvidence extends Pick<CodingValidationExecutionIdentity, 'commit' | 'environment'> {
  readonly kind: 'actual-runtime-coding-consumers';
  readonly passed: boolean;
  readonly nextHost: false;
  readonly realApi: false;
  readonly actualRuntime: true;
  readonly officialGrading: false;
  readonly configuredHostContacted: false;
  readonly partialSelection: false;
  readonly cleanupComplete: boolean;
  readonly unexecutedSdkProbes: typeof CODING_CONSUMER_UNEXECUTED_PROBES;
  readonly hashes: Readonly<Record<string, string>>;
  readonly initialHashes: Readonly<Record<string, string>>;
  readonly builds: readonly CodingParityCommandResult[];
  readonly suites: readonly CodingConsumerSuiteObservation[];
  readonly errors: readonly string[];
  readonly cleanupErrors: readonly string[];
}
export interface CodingConsumerProof {
  readonly run: () => Promise<CodingConsumerEvidence>;
  readonly close: () => Promise<void>;
}

export const CODING_CONSUMER_BUILD_ARGS = [
  ['--filter', 'emception', 'build:ts'],
  ['--filter', '@gameguild/emception-browser', 'build'],
  ['--filter', '@gameguild/emception-ide', 'build'],
  ['--filter', '@game-guild/grading-executor-code', 'build'],
] as const;

export function codingConsumerArguments(key: CodingConsumerSuiteKey, reporter: string, report: string): readonly string[] {
  if (key === 'ui') return ['--filter', '@game-guild/emception-ui', 'test', '--json', `--outputFile=${report}`];
  return ['--test', '--test-concurrency=1', ...(key === 'core' || key === 'browser' || key === 'ide' ? ['--test-timeout=60000'] : []),
    '--test-reporter=spec', '--test-reporter-destination=stdout',
    `--test-reporter=${reporter}`, `--test-reporter-destination=${report}`, ...CODING_CONSUMER_TEST_FILES[key]];
}

export const CODING_CONSUMER_SOURCE_PATHS = [...new Set([
  ...CODING_RUNTIME_SOURCE_PATHS,
  'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'apps/web/package.json',
  'apps/web/scripts/coding-validation-consumers-contracts.mts',
  'apps/web/scripts/coding-validation-consumers-reports.mts',
  'apps/web/scripts/coding-validation-consumers-reporter.mts',
  'apps/web/scripts/coding-validation-consumers.mts',
  'apps/web/scripts/coding-validation-parity.mts',
  ...Object.values(CODING_CONSUMER_TEST_FILES).flat(),
  ...CODING_CONSUMER_UNEXECUTED_PROBES.map(probe => probe.file),
  ...['core', 'browser', 'ide'].flatMap(key => [
    `tools/emception/packages/${key}/package.json`, `tools/emception/packages/${key}/tsconfig.json`,
    `tools/emception/packages/${key}/src/index.ts`, `tools/emception/packages/${key}/dist/index.js`,
  ]),
  'tools/emception/scripts/run-node-tests.mjs',
  'tools/emception/artifacts/toolchain/release/cdn/manifest.json',
  'packages/infrastructure/ui-emception/package.json', 'packages/infrastructure/ui-emception/jest.config.mjs',
  'packages/infrastructure/ui-emception/src/index.ts',
  ...['CodingAssessmentEditor.tsx', 'TestResultsPanel.tsx'].map(path => `packages/infrastructure/ui-emception/src/components/${path}`),
  'packages/tooling/jest/src/index.js',
  ...['plan.ts', 'presets.ts', 'session.ts'].map(path => `packages/infrastructure/ui-emception/src/assessment/${path}`),
  'packages/features/grading-executor-code/package.json', 'packages/features/grading-executor-code/build.mjs',
  'packages/features/grading-executor-code/toolchain-binding.mjs',
  ...['browser.ts', 'execution-budget.ts', 'worker.mjs', 'src/contracts.ts', 'src/test-outcomes.ts',
    'tests/native-probe.mts', 'tests/extraction-cases.ts', 'tests/import-boundary.ts',
    'dist/node/worker.mjs', 'dist/runtime/grading.js', 'dist/build-receipt.json']
    .map(path => `packages/features/grading-executor-code/${path}`),
  'apps/web/scripts/coding-cycle-toolchain-support.mjs', 'apps/web/scripts/coding-cycle-editor-support.mjs',
  'apps/web/scripts/coding-cycle-web-runtime.mjs', 'scripts/ci/classify-release-changes.mjs',
  '.github/workflows/pr-verify.yml', 'apps/web/node_modules/playwright/package.json',
  'packages/infrastructure/ui-emception/node_modules/jest/package.json',
])] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function object(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new TypeError('Consumer evidence needs an object.');
  return value;
}
function list(value: unknown): readonly unknown[] {
  if (!Array.isArray(value)) throw new TypeError('Consumer evidence needs a complete array.');
  return value;
}
function strings(value: unknown): readonly string[] {
  return list(value).map(value => {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError('Consumer evidence needs nonempty strings.');
    return value;
  });
}
function digest(value: unknown): void {
  if (typeof value !== 'string' || !/^[a-f\d]{64}$/.test(value)) throw new TypeError('Consumer evidence needs SHA-256 identities.');
}
function successfulCommand(value: unknown, executable: string, args: readonly string[]): void {
  const command = object(value);
  const actual = strings(command.args);
  if (command.executable !== executable || command.exitCode !== 0 || command.signal !== null || command.interruption !== null || command.cleanupComplete !== true ||
      actual.length !== args.length || actual.some((arg, index) => arg !== args[index]))
    throw new TypeError('Consumer evidence needs the exact successful original command.');
}

export function assertCodingConsumerEvidence(value: unknown): void {
  const source = object(value);
  if (source.kind !== 'actual-runtime-coding-consumers' || source.passed !== true || source.actualRuntime !== true ||
    source.cleanupComplete !== true || ['nextHost', 'realApi', 'officialGrading', 'configuredHostContacted', 'partialSelection']
      .some(field => source[field] !== false) || list(source.errors).length || list(source.cleanupErrors).length)
    throw new TypeError('Consumer evidence cannot ignore failures or certify application/academic acceptance.');
  if (typeof source.commit !== 'string' || !/^[a-f\d]{40}$/.test(source.commit)) throw new TypeError('Consumer evidence needs the full commit.');
  const unexecuted = list(source.unexecutedSdkProbes).map(object);
  if (unexecuted.length !== CODING_CONSUMER_UNEXECUTED_PROBES.length || CODING_CONSUMER_UNEXECUTED_PROBES.some((probe, index) => {
    const row = unexecuted[index];
    return !row || Object.keys(row).length !== 3 || row.file !== probe.file || row.status !== probe.status || row.reason !== probe.reason;
  }))
    throw new TypeError('Consumer evidence must retain the explicit unexecuted SDK-only probe.');
  const environment = object(source.environment);
  for (const field of ['webBaseUrl', 'apiBaseUrl']) {
    const value = environment[field];
    if (typeof value !== 'string') throw new TypeError('Consumer evidence needs local context.');
    const url = new URL(value);
    if (url.origin !== value || !['http:', 'https:'].includes(url.protocol) ||
        !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw new TypeError('Consumer evidence needs credential-free local context.');
  }
  const hashes = object(source.hashes);
  const initial = object(source.initialHashes);
  for (const group of [initial, hashes]) {
    if (Object.keys(group).length !== CODING_CONSUMER_SOURCE_PATHS.length) throw new TypeError('Consumer source scope is incomplete.');
    for (const path of CODING_CONSUMER_SOURCE_PATHS) {
      digest(group[path]);
      if (initial[path] !== hashes[path]) throw new TypeError('Consumer source changed during execution.');
    }
  }
  if (hashes['apps/web/public/emception/manifest.json'] !== hashes['tools/emception/artifacts/toolchain/release/cdn/manifest.json'])
    throw new TypeError('Consumer native and web artifacts must match.');
  const builds = list(source.builds);
  if (builds.length !== CODING_CONSUMER_BUILD_ARGS.length) throw new TypeError('Consumer builds must be complete.');
  CODING_CONSUMER_BUILD_ARGS.forEach((args, index) => successfulCommand(builds[index], 'pnpm', args));
  const suites = list(source.suites).map(object);
  if (suites.length !== CODING_CONSUMER_SUITES.length || new Set(suites.map(suite => suite.key)).size !== suites.length)
    throw new TypeError('Consumer suites are missing or duplicated.');
  for (const key of CODING_CONSUMER_SUITES) {
    const suite = suites.find(suite => suite.key === key);
    if (!suite) throw new TypeError('Consumer suite is missing.');
    const tests = list(suite.tests).map(object);
    const requiredFiles = CODING_CONSUMER_TEST_FILES[key];
    if (suite.runner !== (key === 'ui' ? 'jest' : 'node') || !tests.length || suite.total !== tests.length ||
      suite.passed !== tests.length || ['failed', 'skipped', 'cancelled', 'todo'].some(field => suite[field] !== 0) ||
      tests.some(row => typeof row.id !== 'string' || !row.id.trim() || typeof row.name !== 'string' || !row.name.trim() ||
        typeof row.file !== 'string' || !requiredFiles.includes(row.file) || row.passed !== true) ||
      new Set(tests.map(row => row.id)).size !== tests.length || requiredFiles.some(file => !tests.some(row => row.file === file)))
      throw new TypeError('Consumer evidence needs every original file and unique unskipped test.');
    if (key === 'native') {
      const expected = ['STDIO-CORRECT', 'STDIO-WRONG', 'COMPILE-FAILURE', 'LINK-FAILURE', 'EMPTY-OUTPUT', 'NONZERO-EXIT',
        'FUNCTION-C-CORRECT', 'FUNCTION-C-WRONG', 'FUNCTION-C-MISSING', 'FUNCTION-CPP-CORRECT', 'FUNCTION-CPP-WRONG', 'FUNCTION-CPP-MISSING'];
      if (tests.length !== 12 || expected.some(id => tests.filter(test => test.name === `package EMC-EX-${id}`).length !== 1))
        throw new TypeError('Consumer evidence needs all twelve frozen native controls.');
    }
    digest(suite.reportSha256);
    const command = object(suite.command);
    const args = strings(command.args);
    const report = key === 'ui' ? args.at(-1)?.slice('--outputFile='.length)
      : args.findLast(arg => arg.startsWith('--test-reporter-destination='))?.slice('--test-reporter-destination='.length);
    const reporter = args.findLast(arg => arg.startsWith('--test-reporter='))?.slice('--test-reporter='.length) ?? '';
    if (!report?.startsWith('/') || !report.endsWith(`/${key}.json`) ||
      (key !== 'ui' && (!reporter.startsWith('/') || !reporter.endsWith('/coding-validation-consumers-reporter.mts'))))
      throw new TypeError('Consumer evidence needs its owned structured report destinations.');
    successfulCommand(command, key === 'ui' ? 'pnpm' : 'node', codingConsumerArguments(key, reporter, report));
  }
}
