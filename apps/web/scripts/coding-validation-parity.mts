import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmod, mkdir, mkdtemp, open, readFile, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { CODING_PARITY_SOURCE_PATHS, CODING_PARITY_PROJECT, CODING_PARITY_BUILD_ARGS,
  CODING_PARITY_TS_ARGS, CODING_PARITY_BACKEND_ARGS, assertCodingParityEvidence } from './coding-validation-parity-contracts.mts';
import { readCodingParityVitestReport, readCodingParityTrxReport } from './coding-validation-parity-reports.mts';
import type { CodingParityProofOptions, CodingParityProof, CodingParityCommandOptions, CodingParityEvidence,
  CodingParityCommandResult, CodingParitySuiteObservation } from './coding-validation-parity-contracts.mts';

function groupExists(pid: number): boolean {
  try { process.kill(process.platform === 'win32' ? pid : -pid, 0); return true; }
  catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ESRCH') return false;
    throw error;
  }
}
function signalGroup(pid: number, signal: NodeJS.Signals): void {
  try { process.kill(process.platform === 'win32' ? pid : -pid, signal); }
  catch (error) { if (!(error instanceof Error && 'code' in error && error.code === 'ESRCH')) throw error; }
}
async function drain(pid: number): Promise<boolean> {
  if (!groupExists(pid)) return true;
  for (const signal of ['SIGTERM', 'SIGKILL'] as const) {
    signalGroup(pid, signal);
    const deadline = Date.now() + 2000;
    while (groupExists(pid) && Date.now() < deadline) await new Promise(accept => setTimeout(accept, 20));
    if (!groupExists(pid)) return true;
  }
  return false;
}

export async function runCodingParityCommand(options: CodingParityCommandOptions): Promise<CodingParityCommandResult> {
  if (!Number.isSafeInteger(options.timeoutMs) || options.timeoutMs < 1) throw new TypeError('A parity process needs a bounded deadline.');
  options.signal?.throwIfAborted();
  const log = await open(options.logPath, 'wx', 0o600);
  let deadline: ReturnType<typeof setTimeout> | undefined;
  let force: ReturnType<typeof setTimeout> | undefined;
  let interruption: CodingParityCommandResult['interruption'] = null;
  const child = spawn(options.executable, [...options.args], {
    cwd: options.cwd, stdio: ['ignore', log.fd, log.fd], detached: process.platform !== 'win32',
    env: { ...process.env, DOTNET_PROCESSOR_COUNT: String(Math.max(1, Math.min(4, availableParallelism() - 2))),
      RAYON_NUM_THREADS: '1', MSBUILDDISABLENODEREUSE: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1' },
  });
  const terminate = (reason: 'abort' | 'timeout') => {
    interruption ??= reason;
    if (child.pid) {
      signalGroup(child.pid, 'SIGTERM');
      force ??= setTimeout(() => { if (child.pid) signalGroup(child.pid, 'SIGKILL'); }, 5000);
    }
  };
  const abort = () => terminate('abort');
  try {
    const outcome = new Promise<{ exitCode: number | null; signal: NodeJS.Signals | null }>(accept => {
      child.once('error', () => { /* close follows spawn failure and owns the final outcome. */ });
      child.once('close', (exitCode, signal) => accept({ exitCode, signal }));
    });
    options.signal?.addEventListener('abort', abort, { once: true });
    if (options.signal?.aborted) abort();
    deadline = setTimeout(() => terminate('timeout'), options.timeoutMs);
    const result = await outcome;
    const cleanupComplete = child.pid ? await drain(child.pid) : true;
    return { executable: options.executable, args: [...options.args], ...result, interruption, cleanupComplete };
  } finally {
    clearTimeout(deadline);
    clearTimeout(force);
    options.signal?.removeEventListener('abort', abort);
    await log.close();
  }
}

function sha(bytes: Uint8Array): string { return createHash('sha256').update(bytes).digest('hex'); }
async function hashSources(root: string, paths: readonly string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  for (const path of paths) result[path] = sha(await readFile(resolve(root, path)));
  return result;
}
function currentCommit(root: string): string {
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}
function succeeded(result: CodingParityCommandResult): boolean {
  return result.exitCode === 0 && result.signal === null && result.interruption === null && result.cleanupComplete;
}

export async function prepareCodingParityProof(options: CodingParityProofOptions): Promise<CodingParityProof> {
  options.signal?.throwIfAborted();
  const root = resolve(options.rootDirectory);
  const base = resolve(root, 'apps/web/test-results/coding-grading-validation');
  await mkdir(base, { recursive: true, mode: 0o700 });
  const directory = await mkdtemp(join(base, 'parity-'));
  const controller = new AbortController();
  const signal = options.signal ? AbortSignal.any([controller.signal, options.signal]) : controller.signal;
  const sourcePaths = CODING_PARITY_SOURCE_PATHS.filter(path => !path.startsWith(`${CODING_PARITY_PROJECT}/bin/`));
  const beforeBuild = await hashSources(root, sourcePaths);
  const commit = currentCommit(root);
  const build = await runCodingParityCommand({ executable: 'dotnet', args: CODING_PARITY_BUILD_ARGS,
    cwd: root, logPath: join(directory, 'build.log'), signal, timeoutMs: 900_000 });
  const afterBuild = await hashSources(root, sourcePaths);
  await writeFile(join(directory, 'build.json'), JSON.stringify({ commit, build, beforeBuild, afterBuild }, null, 2), { flag: 'wx', mode: 0o600 });
  if (!succeeded(build) || currentCommit(root) !== commit || !isDeepStrictEqual(beforeBuild, afterBuild))
    throw new Error(`The parity source preparation failed; private evidence: ${directory}`);
  const initialHashes = await hashSources(root, CODING_PARITY_SOURCE_PATHS);
  let active: Promise<CodingParityEvidence> | undefined;
  let closed = false;
  let cleanupComplete = true;
  console.log(`[coding:validation] Contract source evidence: ${directory}`);
  async function execute(): Promise<CodingParityEvidence> {
    const suites: CodingParitySuiteObservation[] = [];
    const errors: string[] = [];
    try {
      const tsArgs: string[] = [...CODING_PARITY_TS_ARGS];
      const tsReport = join(directory, 'typescript.json');
      tsArgs[tsArgs.length - 1] = `--outputFile=${tsReport}`;
      const ts = await runCodingParityCommand({ executable: 'pnpm', args: tsArgs, cwd: root,
        logPath: join(directory, 'typescript.log'), signal, timeoutMs: 900_000 });
      cleanupComplete &&= ts.cleanupComplete;
      await writeFile(join(directory, 'typescript-process.json'), JSON.stringify(ts), { flag: 'wx', mode: 0o600 });
      if (!succeeded(ts)) throw new Error('typescript-process-failed');
      await chmod(tsReport, 0o600);
      const tsBytes = await readFile(tsReport);
      const tsValue: unknown = JSON.parse(tsBytes.toString('utf8'));
      suites.push(readCodingParityVitestReport(tsValue, sha(tsBytes), ts));
      const backendArgs: string[] = [...CODING_PARITY_BACKEND_ARGS];
      const backendDirectory = join(directory, 'backend');
      await mkdir(backendDirectory, { mode: 0o700 });
      backendArgs[backendArgs.indexOf('--results-directory') + 1] = backendDirectory;
      const backend = await runCodingParityCommand({ executable: 'dotnet', args: backendArgs, cwd: root,
        logPath: join(directory, 'backend.log'), signal, timeoutMs: 900_000 });
      cleanupComplete &&= backend.cleanupComplete;
      await writeFile(join(directory, 'backend-process.json'), JSON.stringify(backend), { flag: 'wx', mode: 0o600 });
      if (!succeeded(backend)) throw new Error('backend-process-failed');
      await chmod(join(backendDirectory, 'backend.trx'), 0o600);
      const backendBytes = await readFile(join(backendDirectory, 'backend.trx'));
      suites.push(readCodingParityTrxReport(backendBytes.toString('utf8'), sha(backendBytes), backend));
    } catch { errors.push('contract-process-or-report-failed'); }
    const hashes = await hashSources(root, CODING_PARITY_SOURCE_PATHS);
    if (currentCommit(root) !== commit || !isDeepStrictEqual(initialHashes, hashes)) errors.push('contract-source-changed');
    let source: CodingParityEvidence = {
      kind: 'actual-contract-coding-parity', commit, environment: options.environment,
      passed: errors.length === 0 && cleanupComplete, nextHost: false, realApi: false, actualRuntime: false,
      officialGrading: false, configuredHostContacted: false, partialSelection: false, cleanupComplete,
      hashes, initialHashes, build, suites, errors, cleanupErrors: cleanupComplete ? [] : ['owned-command-cleanup-failed'],
    };
    try { assertCodingParityEvidence(source); }
    catch { source = { ...source, passed: false, errors: [...errors, 'contract-source-oracle-failed'] }; }
    await writeFile(join(directory, 'report.json'), JSON.stringify(source, null, 2), { flag: 'wx', mode: 0o600 });
    return source;
  }
  return {
    run() {
      if (closed || active) return Promise.reject(new Error('The owned contract source is closed or already executed.'));
      active = execute();
      return active;
    },
    async close() {
      closed = true;
      controller.abort();
      await active;
      if (!cleanupComplete) throw new Error('The contract source command cleanup was not verified.');
    },
  };
}
