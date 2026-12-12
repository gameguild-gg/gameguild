import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { startStackSupervisor } from '../../../scripts/e2e-stack.mjs';
import { assertAuthoringHostEvidence } from './coding-authoring-browser-contracts.mts';
import { runAuthoringHostProof } from './coding-authoring-browser-proof.mts';
import { assertLearnerHostEvidence } from './coding-learner-browser-contracts.mts';
import { runLearnerHostProof, runCoreCodingProof } from './coding-learner-browser-proof.mts';
import { assertCoreCodingEvidence } from './coding-cycle-core-contracts.mts';
import { assertUnshadowedCodeWorkerFaultControls, createCoreCodingWorkerControl, requireIdleCoreCodingStack,
  type CoreCodingWorkerControl } from './coding-cycle-worker-control.mts';
import { verifyCodingCycleToolchain } from './coding-cycle-toolchain-support.mjs';
import { E2E_ADMIN_TOTP_SECRET } from './sign-in-mfa-support.mjs';
import { resolveCodingHostEnvironment } from './coding-host-environment.mjs';
import { CODING_VALIDATION_SOURCE_CASE_IDS } from './coding-validation-catalog.mts';
import { runCodingExerciseValidationProof } from './coding-surface-exercise-validation-e2e.mjs';
import { prepareCodingParityProof } from './coding-validation-parity.mts';
import type { CodingParityProof } from './coding-validation-parity-contracts.mts';
import { prepareCodingConsumerProof } from './coding-validation-consumers.mts';
import type { CodingConsumerProof } from './coding-validation-consumers-contracts.mts';
import type { CodingProofKind } from './coding-validation-contracts.mts';
import type { CodingValidationHostRequest, CodingValidationHostResponse } from './coding-validation-host-contracts.mts';

const root = resolve(import.meta.dirname, '../../..');
let environment: { readonly webBaseUrl: string; readonly apiBaseUrl: string } | undefined;
let kinds: readonly CodingProofKind[] = [];
let worker: CoreCodingWorkerControl | undefined;
let parity: CodingParityProof | undefined;
let consumers: CodingConsumerProof | undefined;
let stop: (() => Promise<void>) | undefined;
let active: Promise<void> | undefined;
let closing: Promise<void> | undefined;
let ready = false;
let hostCleanupPassed = true;
const executed = new Set<CodingProofKind>();
const runtimeCancellation = new AbortController();

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function isKind(value: unknown): value is CodingProofKind {
  return typeof value === 'string' && Object.hasOwn(CODING_VALIDATION_SOURCE_CASE_IDS, value);
}
function request(value: unknown): CodingValidationHostRequest {
  if (!isRecord(value)) throw new TypeError('Invalid coding host request.');
  if (value.type === 'close' && Object.keys(value).length === 1) return { type: 'close' };
  if (value.type === 'run' && Object.keys(value).length === 2 && isKind(value.sourceKind)) return { type: 'run', sourceKind: value.sourceKind };
  if (value.type === 'initialize' && Object.keys(value).length === 3 && isRecord(value.environment) &&
    Object.keys(value.environment).length === 2 && typeof value.environment.webBaseUrl === 'string' &&
    typeof value.environment.apiBaseUrl === 'string' && Array.isArray(value.sourceKinds)) {
    const values: readonly unknown[] = value.sourceKinds;
    if (values.length && values.every(isKind) && new Set(values).size === values.length) {
      return { type: 'initialize', environment: { webBaseUrl: value.environment.webBaseUrl, apiBaseUrl: value.environment.apiBaseUrl }, sourceKinds: values };
    }
  }
  throw new TypeError('Invalid coding host request.');
}
function send(value: CodingValidationHostResponse): Promise<void> {
  return new Promise((accept, reject) => {
    if (!process.connected || !process.send) { reject(new Error('Coding host IPC is unavailable.')); return; }
    process.send(value, (error: Error | null) => error ? reject(new Error('Coding host IPC failed.')) : accept());
  });
}

async function initialize(message: Extract<CodingValidationHostRequest, { type: 'initialize' }>): Promise<void> {
  environment = resolveCodingHostEnvironment({ E2E_RUN: '1',
    PLAYWRIGHT_WEB_BASE_URL: message.environment.webBaseUrl, API_BASE_URL: message.environment.apiBaseUrl });
  kinds = message.sourceKinds;
  const hostRequired = kinds.some(kind => kind.startsWith('actual-host-'));
  if (hostRequired && (environment.webBaseUrl !== 'http://localhost:3000' || environment.apiBaseUrl !== 'http://localhost:8080')) {
    throw new TypeError('The existing owned dev-fast stack requires its standard local ports.');
  }
  if (hostRequired) await requireIdleCoreCodingStack(environment);
  if (kinds.includes('actual-contract-coding-parity')) {
    parity = await prepareCodingParityProof({ rootDirectory: root, environment, signal: runtimeCancellation.signal });
  }
  if (kinds.includes('actual-runtime-coding-consumers')) {
    consumers = await prepareCodingConsumerProof({ rootDirectory: root, environment, signal: runtimeCancellation.signal });
  }
  if (kinds.some(kind => kind === 'actual-host-coding-solving' || kind === 'actual-host-coding-official-cycle')) {
    await verifyCodingCycleToolchain(resolve(root, 'apps/web/public/emception/manifest.json'));
  }
  if (kinds.includes('actual-host-coding-official-cycle')) {
    assertUnshadowedCodeWorkerFaultControls(await readFile(resolve(root, '.env'), 'utf8'));
    const executor = resolve(root, 'packages/features/grading-executor-code');
    const built = spawnSync(process.execPath, ['build.mjs'], { cwd: executor, stdio: 'inherit' });
    if (built.status !== 0) throw new Error('The official executor build failed.');
    worker = await createCoreCodingWorkerControl(resolve(executor, 'dist/node/worker.mjs'), environment);
    Object.assign(process.env, {
      Seed__AdminTotpSecret: E2E_ADMIN_TOTP_SECRET,
      CodeGradingWorker__NodeExecutable: process.execPath,
      CodeGradingWorker__ScriptPath: worker.scriptPath,
      CodeGradingWorker__BrowserDirectory: worker.browserDirectory,
      CodeGradingWorker__BrowserChannel: 'chrome',
      CodeGradingWorker__RuntimeDirectory: resolve(executor, 'dist/runtime'),
      CodeGradingWorker__CdnDirectory: resolve(root, 'apps/web/public/emception'),
    });
  }
  if (hostRequired) await startStackSupervisor(value => { stop = value; });
  ready = true;
  await send({ type: 'ready' });
}

async function run(kind: CodingProofKind): Promise<void> {
  if (!ready || !environment || !kinds.includes(kind) || executed.has(kind)) throw new Error('Coding host execution is not owned or already ran.');
  executed.add(kind);
  const source = kind === 'actual-contract-coding-parity'
    ? await (parity?.run() ?? Promise.reject(new Error('The contract source is not prepared.')))
    : kind === 'actual-runtime-coding-consumers'
    ? await (consumers?.run() ?? Promise.reject(new Error('The consumer source is not prepared.')))
    : kind === 'actual-runtime-coding-authoring-validation'
    ? await runCodingExerciseValidationProof({ environment, signal: runtimeCancellation.signal })
    : kind === 'actual-host-coding-authoring'
    ? await runAuthoringHostProof(environment, assertAuthoringHostEvidence)
    : kind === 'actual-host-coding-solving'
      ? await runLearnerHostProof(environment, assertLearnerHostEvidence)
      : worker ? await runCoreCodingProof(environment, assertCoreCodingEvidence, worker)
        : (() => { throw new Error('The official worker is not acquired.'); })();
  if (source.cleanupErrors.length) hostCleanupPassed = false;
  await send({ type: 'result', source });
}

function shutdown(code: number): Promise<void> {
  closing ??= (async () => {
    let cleanupPassed = true;
    runtimeCancellation.abort();
    try { await active; } catch { code ||= 1; }
    cleanupPassed = hostCleanupPassed;
    try { await stop?.(); } catch { cleanupPassed = false; }
    try { await worker?.close(); } catch { cleanupPassed = false; }
    try { await parity?.close(); } catch { cleanupPassed = false; }
    try { await consumers?.close(); } catch { cleanupPassed = false; }
    try { await send({ type: 'closed', cleanupPassed }); }
    catch { cleanupPassed = false; }
    process.exit(cleanupPassed ? code : 1);
  })();
  return closing;
}

process.on('message', (value: unknown) => {
  try {
    const message = request(value);
    if (message.type === 'close') { void shutdown(0); return; }
    if (closing || active) throw new Error('Coding host operation is already active.');
    if (message.type === 'initialize' && environment) throw new Error('Coding host already initialized.');
    active = message.type === 'initialize' ? initialize(message) : run(message.sourceKind);
    void active.then(() => { active = undefined; }, () => {
      active = undefined;
      void send({ type: 'failed' }).finally(() => shutdown(ready ? 0 : 1));
    });
  } catch {
    void send({ type: 'failed' }).finally(() => shutdown(1));
  }
});
// SIGTERM is the bounded fallback after a graceful close deadline. Stop the
// owned stack even if a browser operation no longer settles; never claim that
// a forced interruption completed the host's fixture/browser cleanup.
for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143]] as const) {
  process.once(signal, () => { runtimeCancellation.abort(); void Promise.resolve().then(() => stop?.()).finally(() => shutdown(code)); });
}
process.once('disconnect', () => { runtimeCancellation.abort(); void Promise.resolve().then(() => stop?.()).finally(() => shutdown(1)); });
