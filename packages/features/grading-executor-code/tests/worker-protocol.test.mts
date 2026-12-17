import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { codeWorkerFailureSchema, CODE_WORKER_MAX_INPUT_BYTES } from '../src/contracts.ts';
import { extractionCases } from './extraction-cases.ts';

const first = extractionCases[0];
if (!first) throw new Error('Missing frozen request fixture.');
const request = first.request;
const root = resolve(import.meta.dirname, '..');

async function rejectRequest(body: string, expectedPhase: 'input' | 'artifact verification', manifest?: string): Promise<void> {
  const fixture = await mkdtemp(resolve(tmpdir(), 'code-executor-protocol-'));
  try {
    const runtime = resolve(fixture, 'runtime');
    const cdn = resolve(fixture, 'cdn');
    await mkdir(runtime);
    await mkdir(cdn);
    if (manifest !== undefined) await writeFile(resolve(cdn, 'manifest.json'), manifest);
    const child = spawn(process.execPath, [resolve(root, 'dist/node/worker.mjs'), runtime, cdn], {
      cwd: root, stdio: ['pipe', 'pipe', 'pipe'], env: { PATH: process.env.PATH, HOME: process.env.HOME },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString(); });
    child.stdin.on('error', () => undefined);
    const deadline = setTimeout(() => { child.kill('SIGKILL'); }, 10_000);
    const completion = new Promise<void>((done, reject) => {
      child.once('error', reject);
      child.once('close', (code, signal) => {
        try {
          assert.equal(signal, null);
          assert.equal(code, 1);
          assert.equal(stdout, '', 'Invalid requests must not create a student receipt.');
          assert.equal(codeWorkerFailureSchema.parse(JSON.parse(stderr)).phase, expectedPhase);
          assert.equal(stderr.includes('private-canary'), false);
          assert.equal(stderr.includes(fixture), false);
          done();
        } catch (error) { reject(error); }
      });
    });
    child.stdin.end(body);
    try { await completion; }
    finally { clearTimeout(deadline); }
  } finally { await rm(fixture, { recursive: true, force: true }); }
}

for (const [id, body] of [
  ['malformed-json', '{private-canary'],
  ['wrong-schema', JSON.stringify({ ...request, schemaVersion: 2 })],
  ['unknown-field', JSON.stringify({ ...request, scriptPath: 'private-canary' })],
  ['missing-definition', JSON.stringify({ ...request, definition: undefined })],
  ['missing-files', JSON.stringify({ ...request, files: null })],
  ['wrong-encoding', JSON.stringify({ ...request, files: { 'private-canary.cpp': { encoding: 'base64', content: 'AA==' } } })],
  ['historical-binding', JSON.stringify({ ...request, toolchain: { ...request.toolchain, artifactVersion: '4.4.0' } })],
  ['input-byte-budget', ' '.repeat(CODE_WORKER_MAX_INPUT_BYTES + 1)],
] as const) {
  test(`worker protocol rejects ${id} before artifact/browser execution`, () => rejectRequest(body, 'input'));
}

for (const [id, manifest] of [
  ['missing-artifacts', undefined], ['malformed-manifest', '{private-canary'],
  ['wrong-binding', JSON.stringify({ schemaVersion: 2, ...request.toolchain, artifactVersion: 'private-canary' })],
] as const) {
  test(`worker protocol rejects ${id} without a fallback or zero grade`,
    () => rejectRequest(JSON.stringify(request), 'artifact verification', manifest));
}
