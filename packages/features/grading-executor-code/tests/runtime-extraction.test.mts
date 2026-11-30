import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import test from 'node:test';
import { codeWorkerFailureSchema, codeWorkerReceiptSchema } from '../src/contracts.ts';
import { extractionCases } from './extraction-cases.ts';

const root = resolve(import.meta.dirname, '..');
const repo = resolve(root, '../../..');
const baseline = process.env.CODE_EXECUTOR_BASELINE === '1';
const worker = resolve(baseline ? `${repo}/tools/emception/grading` : `${root}/dist/node`, 'worker.mjs');
const runtime = baseline ? resolve(repo, 'tools/emception/artifacts/grading/runtime') : resolve(root, 'dist/runtime');
const cdn = resolve(repo, 'tools/emception/artifacts/toolchain/release/cdn');
const manifestHash = createHash('sha256').update(await readFile(resolve(cdn, 'manifest.json'))).digest('hex');
const live = new Map<number, string>();
const evidenceRoot = resolve(root, 'test-results/extraction');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, baseline ? 'baseline-' : 'package-'));
const observations: unknown[] = [];
console.log(`Native extraction evidence: ${evidence}`);

function json(value: string): unknown {
  try { return JSON.parse(value); }
  catch { return undefined; }
}

async function ownedProcesses(parent: number): Promise<void> {
  // Walk only this request's descendants, not every unrelated OS process.
  const children = await readFile(`/proc/${parent}/task/${parent}/children`, 'utf8').catch(() => '');
  for (const id of children.trim().split(/\s+/).filter(Boolean)) {
    const pid = Number(id);
    const state = await processState(pid);
    if (state && !live.has(pid)) {
      live.set(pid, state.start);
      await ownedProcesses(pid);
    }
  }
}

async function processState(pid: number): Promise<{ readonly start: string; readonly running: boolean } | undefined> {
  const stat = await readFile(`/proc/${pid}/stat`, 'utf8').catch(() => '');
  const fields = stat.slice(stat.lastIndexOf(')') + 2).split(' ');
  const start = fields[19];
  return stat && start ? { start, running: fields[0] !== 'Z' } : undefined;
}

async function availableMemory(): Promise<void> {
  const memory = await readFile('/proc/meminfo', 'utf8');
  const total = Number(/MemTotal:\s+(\d+)/.exec(memory)?.[1]);
  const available = Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]);
  assert.ok(available > Math.max(2 * 1024 * 1024, total * 0.15), 'Insufficient OS memory headroom for a native control.');
}

for (const fixture of extractionCases) {
  test(`${baseline ? 'baseline' : 'package'} ${fixture.id}`, { timeout: 310_000 }, async () => {
    await availableMemory();
    const raw = JSON.stringify(fixture.request);
    const requestHash = createHash('sha256').update(raw).digest('hex');
    const child = spawn(process.execPath, [worker, runtime, cdn], {
      cwd: root, stdio: ['pipe', 'pipe', 'pipe'],
      env: { PATH: process.env.PATH, HOME: process.env.HOME,
        GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL: process.env.GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL ?? 'chrome' },
    });
    assert.ok(child.pid);
    const pid = child.pid;
    let stdout = '';
    let stderr = '';
    let sampling: Promise<void> | undefined;
    let sampleError: unknown;
    const sampler = setInterval(() => {
      if (sampling) return;
      sampling = (async () => {
        for (const [owned, start] of live) {
          if ((await processState(owned))?.start === start) await ownedProcesses(owned);
        }
      })().catch(error => { sampleError = error; }).finally(() => { sampling = undefined; });
    }, 100);
    const watchdog = setTimeout(() => { child.kill('SIGKILL'); }, 300_000);
    const completion = new Promise<void>((done, reject) => {
      child.once('error', reject);
      child.once('close', (code, signal) => {
        try {
          assert.equal(signal, null, 'Worker must settle without a forced signal.');
          assert.equal(code, 0, `Worker failed: ${stderr.slice(0, 1000)}`);
          const receipt = codeWorkerReceiptSchema.parse(JSON.parse(stdout));
          assert.equal(receipt.requestHash, requestHash);
          assert.equal(receipt.manifestHash, manifestHash);
          assert.deepEqual(receipt.passed, fixture.passed);
          assert.equal(stderr, '');
          done();
        } catch (error) { reject(error); }
      });
    });
    child.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString(); });
    child.stdin.on('error', () => undefined);
    child.stdin.end(raw);
    const errors: unknown[] = [];
    const lingering: number[] = [];
    try {
      const initial = await processState(pid);
      if (initial) live.set(pid, initial.start);
      await completion;
    } catch (error) { errors.push(error); }
    finally {
      clearInterval(sampler);
      clearTimeout(watchdog);
      await sampling;
      if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
      for (const [owned, start] of live) {
        const state = await processState(owned);
        if (state?.running && state.start === start) {
          lingering.push(owned);
          try { process.kill(owned, 'SIGKILL'); }
          catch (error) {
            if (!(error instanceof Error) || !('code' in error) || error.code !== 'ESRCH') errors.push(error);
          }
        }
      }
      live.clear();
      const receipt = codeWorkerReceiptSchema.safeParse(json(stdout));
      const failure = codeWorkerFailureSchema.safeParse(json(stderr));
      observations.push({ id: fixture.id, requestHash, manifestHash, expected: fixture.passed,
        observed: receipt.success ? receipt.data.passed : null,
        receiptValid: receipt.success, failureValid: failure.success,
        failure: failure.success ? failure.data : null, exitCode: child.exitCode, signal: child.signalCode,
        clean: lingering.length === 0 });
      await writeFile(resolve(evidence, 'report.json'), JSON.stringify({
        candidateOnly: true, baseline, worker, runtime, manifestHash, observations,
      }, null, 2) + '\n');
    }
    if (lingering.length) errors.push(new Error('Worker/browser children required harness cleanup.'));
    if (sampleError !== undefined) errors.push(sampleError);
    if (errors.length === 1) throw errors[0];
    if (errors.length > 1) throw new AggregateError(errors, `Native extraction ${fixture.id} failed.`);
  });
}
