import { execFileSync, fork, type ChildProcess } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, open, readFile, stat, type FileHandle } from 'node:fs/promises';
import { resolve } from 'node:path';
import { resolveCodingHostEnvironment } from './coding-host-environment.mjs';
import { CODING_VALIDATION_SOURCE_PATHS } from './coding-validation-evidence.mts';
import type { CodingValidationHostOptions } from './coding-validation-host-contracts.mts';
import type { CodingProofKind } from './coding-validation-contracts.mts';
import type { CodingValidationExecutionIdentity, CodingValidationExecutionPorts } from './coding-validation-orchestration-contracts.mts';

export const CODING_VALIDATION_HOST_SOURCE_PATHS = [
  'package.json', 'apps/web/package.json', 'scripts/e2e-stack.mjs',
  'apps/web/scripts/coding-validation-profile-contracts.mts',
  'apps/web/scripts/coding-validation-profiles.mts',
  'apps/web/scripts/coding-validation-profile-entry.mts',
  'apps/web/scripts/coding-validation-report.mts',
  'apps/web/scripts/coding-validation-contracts.mts',
  'apps/web/scripts/coding-validation-catalog.mts',
  'apps/web/scripts/coding-validation-evidence.mts',
  'apps/web/scripts/coding-validation-orchestration-contracts.mts',
  'apps/web/scripts/coding-validation-orchestration.mts',
  'apps/web/scripts/coding-validation-host-contracts.mts',
  'apps/web/scripts/coding-validation-host.mts',
  'apps/web/scripts/coding-validation-host-worker.mts',
] as const;

export async function captureCodingValidationIdentity(
  root: string, environment: CodingValidationExecutionIdentity['environment'], kind: CodingProofKind,
): Promise<CodingValidationExecutionIdentity> {
  const local = resolveCodingHostEnvironment({ E2E_RUN: '1',
    PLAYWRIGHT_WEB_BASE_URL: environment.webBaseUrl, API_BASE_URL: environment.apiBaseUrl });
  const paths = CODING_VALIDATION_SOURCE_PATHS[kind];
  if (!paths) throw new TypeError('Unknown coding host kind.');
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  if (!/^[a-f\d]{40}$/.test(commit)) throw new TypeError('Invalid current coding source commit.');
  const sourceHashes: Record<string, string> = {};
  for (const path of new Set([...paths, ...CODING_VALIDATION_HOST_SOURCE_PATHS])) {
    sourceHashes[path] = createHash('sha256').update(await readFile(resolve(root, path))).digest('hex');
  }
  return { commit, environment: local, sourceHashes };
}

interface ProcessExit { readonly exitCode: number | null; readonly signal: NodeJS.Signals | null }
type Reply = { readonly type: 'ready' } | { readonly type: 'result'; readonly source: unknown } | { readonly type: 'process-exit'; readonly outcome: ProcessExit };
interface PendingReply {
  readonly expected: 'ready' | 'result';
  readonly resolve: (value: Reply) => void;
  readonly reject: (error: Error) => void;
  readonly timer: ReturnType<typeof setTimeout>;
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

async function within<T>(promise: Promise<T>, milliseconds: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try { return await Promise.race([promise, new Promise<null>(accept => { timer = setTimeout(() => accept(null), milliseconds); })]); }
  finally { clearTimeout(timer); }
}

export function createCodingValidationHostPorts(options: CodingValidationHostOptions): CodingValidationExecutionPorts {
  const environment = resolveCodingHostEnvironment({ E2E_RUN: '1',
    PLAYWRIGHT_WEB_BASE_URL: options.environment.webBaseUrl, API_BASE_URL: options.environment.apiBaseUrl });
  if (!options.sourceKinds.length || new Set(options.sourceKinds).size !== options.sourceKinds.length ||
    options.sourceKinds.some(kind => !Object.hasOwn(CODING_VALIDATION_SOURCE_PATHS, kind))) throw new TypeError('Invalid owned coding host kinds.');
  const startupMs = options.startupTimeoutMs ?? 900_000;
  const groupMs = options.groupTimeoutMs ?? 3_600_000;
  const cleanupMs = options.cleanupTimeoutMs ?? 60_000;
  if ([startupMs, groupMs, cleanupMs].some(value => !Number.isSafeInteger(value) || value < 1)) throw new TypeError('Invalid coding host deadline.');
  let child: ChildProcess | undefined;
  let log: FileHandle | undefined;
  let pending: PendingReply | undefined;
  let outcome: ProcessExit | undefined;
  let exited: Promise<ProcessExit> | undefined;
  let attempted = false;
  let ready = false;
  let protocolFailed = false;
  let startupFailed = false;
  let cleanupPassed = false;
  let cleanupAcknowledged = false;
  let closing: Promise<void> | undefined;
  const rejectPending = (message: string) => {
    const current = pending;
    pending = undefined;
    if (current) { clearTimeout(current.timer); current.reject(new Error(message)); }
  };
  const abort = () => { rejectPending('Coding host execution was cancelled.'); child?.kill('SIGTERM'); };
  function receive(value: unknown): void {
    if (record(value) && value.type === 'closed' && Object.keys(value).length === 2 && typeof value.cleanupPassed === 'boolean') {
      cleanupPassed = !cleanupAcknowledged && value.cleanupPassed;
      cleanupAcknowledged = true;
      return;
    }
    if (record(value) && value.type === 'failed' && Object.keys(value).length === 1) {
      startupFailed = !ready;
      rejectPending('Coding host initialization or execution failed.');
      return;
    }
    const current = pending;
    if (!record(value) || !current || value.type !== current.expected ||
      (value.type === 'ready' ? Object.keys(value).length !== 1 : !Object.hasOwn(value, 'source') || Object.keys(value).length !== 2)) {
      protocolFailed = true;
      rejectPending('Coding host protocol rejected an invalid message.');
      return;
    }
    clearTimeout(current.timer);
    pending = undefined;
    current.resolve(value.type === 'ready' ? { type: 'ready' } : { type: 'result', source: value.source });
  }
  function exchange(expected: PendingReply['expected'], request: object, milliseconds: number): Promise<Reply> {
    if (pending || protocolFailed || !child?.connected) return Promise.reject(new Error('Coding host protocol is not ready.'));
    return new Promise<Reply>((accept, reject) => {
      const timer = setTimeout(() => rejectPending('Coding host response timeout.'), milliseconds);
      pending = { expected, resolve: accept, reject, timer };
      child?.send(request, error => { if (error) rejectPending('Coding host request transport failed.'); });
    });
  }
  return {
    async acquire() {
      if (attempted || closing) throw new Error('Coding host acquisition already attempted or closed.');
      attempted = true;
      if (options.signal?.aborted) throw new Error('Coding host acquisition was cancelled.');
      await mkdir(options.logDirectory, { recursive: true, mode: 0o700 });
      if (((await stat(options.logDirectory)).mode & 0o077) !== 0) throw new Error('Coding host requires a private log directory.');
      log = await open(resolve(options.logDirectory, 'host.log'), 'wx', 0o600);
      child = fork(options.workerScript ?? resolve(import.meta.dirname, 'coding-validation-host-worker.mts'), [], {
        cwd: options.rootDirectory, stdio: ['ignore', log.fd, log.fd, 'ipc'], serialization: 'advanced',
        execArgv: [], env: { ...process.env, E2E_RUN: '1', PLAYWRIGHT_WEB_BASE_URL: environment.webBaseUrl,
          API_BASE_URL: environment.apiBaseUrl, E2E_API_HEALTH_URL: `${environment.apiBaseUrl}/health` },
      });
      child.on('message', receive);
      exited = new Promise(accept => {
        child?.once('error', () => rejectPending('Coding host process startup failed.'));
        child?.once('close', (exitCode: number | null, signal: NodeJS.Signals | null) => {
          outcome = { exitCode, signal };
          const current = pending;
          pending = undefined;
          if (current) { clearTimeout(current.timer); current.resolve({ type: 'process-exit', outcome }); }
          accept(outcome);
        });
      });
      options.signal?.addEventListener('abort', abort, { once: true });
      if (options.signal?.aborted) abort();
      const reply = await exchange('ready', { type: 'initialize', environment, sourceKinds: options.sourceKinds }, startupMs);
      if (reply.type !== 'ready' || protocolFailed || options.signal?.aborted) throw new Error('Coding host startup failed.');
      ready = true;
    },
    captureIdentity: kind => captureCodingValidationIdentity(options.rootDirectory, environment, kind),
    async run(group) {
      if (!ready || closing || protocolFailed) throw new Error('Coding host is not acquired and ready.');
      if (!options.sourceKinds.includes(group.sourceKind)) throw new TypeError('Coding host kind is not owned by this lifecycle.');
      const reply = await exchange('result', { type: 'run', sourceKind: group.sourceKind }, groupMs);
      if (reply.type === 'process-exit') return { ...reply.outcome, source: null };
      if (reply.type !== 'result' || protocolFailed) throw new Error('Coding host rejected its execution response.');
      return { exitCode: 0, signal: null, source: reply.source };
    },
    release() {
      closing ??= (async () => {
        rejectPending('Coding host lifecycle is closing.');
        let forced = false;
        try {
          if (child && exited) {
            if (!outcome && child.connected) child.send({ type: 'close' }, error => { if (error) child?.kill('SIGTERM'); });
            if (!await within(exited, cleanupMs)) {
              forced = true;
              child.kill('SIGTERM');
              if (!await within(exited, cleanupMs)) { child.kill('SIGKILL'); await within(exited, 5000); }
            }
            const expectedExit = outcome?.exitCode === 0 || (startupFailed && outcome?.exitCode === 1) ||
              (options.signal?.aborted && [130, 143].includes(outcome?.exitCode ?? -1));
            if (forced || !cleanupPassed || !expectedExit || outcome?.signal) throw new Error('Coding host cleanup could not be verified.');
          }
        } finally {
          options.signal?.removeEventListener('abort', abort);
          await log?.close();
        }
      })();
      return closing;
    },
  };
}
