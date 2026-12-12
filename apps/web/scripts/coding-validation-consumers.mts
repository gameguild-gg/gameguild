import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmod, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { runCodingParityCommand } from './coding-validation-parity.mts';
import { verifyCodingCycleToolchain } from './coding-cycle-toolchain-support.mjs';
import { CODING_CONSUMER_BUILD_ARGS, CODING_CONSUMER_SOURCE_PATHS, CODING_CONSUMER_SUITES,
  CODING_CONSUMER_UNEXECUTED_PROBES, assertCodingConsumerEvidence, codingConsumerArguments } from './coding-validation-consumers-contracts.mts';
import { readCodingConsumerSuiteReport } from './coding-validation-consumers-reports.mts';
import type { CodingConsumerEvidence, CodingConsumerProof, CodingConsumerSuiteObservation } from './coding-validation-consumers-contracts.mts';
import type { CodingParityProofOptions, CodingParityCommandResult } from './coding-validation-parity-contracts.mts';

const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
async function hashes(root: string, paths: readonly string[]): Promise<Record<string, string>> {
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

export async function prepareCodingConsumerProof(options: CodingParityProofOptions): Promise<CodingConsumerProof> {
  options.signal?.throwIfAborted();
  const root = resolve(options.rootDirectory);
  const parent = join(root, 'apps/web/test-results/coding-grading-validation');
  await mkdir(parent, { recursive: true, mode: 0o700 });
  const directory = await mkdtemp(join(parent, 'consumers-'));
  const controller = new AbortController();
  const signal = options.signal ? AbortSignal.any([options.signal, controller.signal]) : controller.signal;
  const sourcePaths = CODING_CONSUMER_SOURCE_PATHS.filter(path => !path.includes('/dist/'));
  const beforeBuild = await hashes(root, sourcePaths);
  const commit = currentCommit(root);
  const builds: CodingParityCommandResult[] = [];
  for (const [index, args] of CODING_CONSUMER_BUILD_ARGS.entries()) {
    const result = await runCodingParityCommand({ executable: 'pnpm', args, cwd: root,
      logPath: join(directory, `build-${index}.log`), signal, timeoutMs: 900_000 });
    builds.push(result);
    await writeFile(join(directory, `build-${index}.json`), JSON.stringify(result), { mode: 0o600, flag: 'wx' });
    if (!succeeded(result)) throw new Error(`Consumer preparation failed; private evidence: ${directory}`);
  }
  await verifyCodingCycleToolchain(join(root, 'apps/web/public/emception/manifest.json'));
  if (currentCommit(root) !== commit || !isDeepStrictEqual(beforeBuild, await hashes(root, sourcePaths)))
    throw new Error(`Consumer source changed during preparation; private evidence: ${directory}`);
  const initialHashes = await hashes(root, CODING_CONSUMER_SOURCE_PATHS);
  let active: Promise<CodingConsumerEvidence> | undefined;
  let attempted = false;
  let closed = false;
  console.log(`[coding:validation] Consumer source evidence: ${directory}`);
  async function execute(): Promise<CodingConsumerEvidence> {
    const suites: CodingConsumerSuiteObservation[] = [];
    const errors: string[] = [];
    const cleanupErrors: string[] = [];
    let finalHashes = initialHashes;
    let passed = false;
    try {
      for (const key of CODING_CONSUMER_SUITES) {
        const report = join(directory, `${key}.json`);
        const args = codingConsumerArguments(key, join(root, 'apps/web/scripts/coding-validation-consumers-reporter.mts'), report);
        const command = await runCodingParityCommand({ executable: key === 'ui' ? 'pnpm' : 'node', args, cwd: root,
          logPath: join(directory, `${key}.log`), signal, timeoutMs: key === 'native' ? 3_600_000 : 900_000 });
        if (!command.cleanupComplete) cleanupErrors.push(`Consumer ${key} process cleanup failed.`);
        await writeFile(join(directory, `${key}-process.json`), JSON.stringify(command), { mode: 0o600, flag: 'wx' });
        if (!succeeded(command)) throw new Error(`Consumer ${key} process failed.`);
        await chmod(report, 0o600);
        const bytes = await readFile(report);
        const value: unknown = JSON.parse(bytes.toString('utf8'));
        suites.push(readCodingConsumerSuiteReport(key, value, sha(bytes), command));
      }
      finalHashes = await hashes(root, CODING_CONSUMER_SOURCE_PATHS);
      if (currentCommit(root) !== commit || !isDeepStrictEqual(initialHashes, finalHashes)) throw new Error('Consumer source changed during execution.');
      assertCodingConsumerEvidence(evidence(true));
      passed = true;
    } catch (error: unknown) { errors.push(error instanceof Error ? error.message : 'Consumer source failed.'); }
    const result = evidence(passed);
    await writeFile(join(directory, 'report.json'), JSON.stringify(result, null, 2), { mode: 0o600, flag: 'wx' });
    return result;
    function evidence(passed: boolean): CodingConsumerEvidence {
      return { kind: 'actual-runtime-coding-consumers', passed, commit, environment: options.environment,
        nextHost: false, realApi: false, actualRuntime: true, officialGrading: false,
        configuredHostContacted: false, partialSelection: false, cleanupComplete: cleanupErrors.length === 0,
        unexecutedSdkProbes: CODING_CONSUMER_UNEXECUTED_PROBES,
        builds, suites, initialHashes, hashes: finalHashes, errors, cleanupErrors };
    }
  }
  return {
    run() {
      if (closed || attempted) throw new Error('Consumer proof is closed or already attempted.');
      attempted = true;
      active = execute();
      return active;
    },
    async close() { closed = true; controller.abort(); await active; },
  };
}
