import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, realpath, rm, rmdir, stat } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import type { LearnerHostEnvironment } from './coding-learner-browser-contracts.mts';

export interface CoreCodingWorkerControl {
  readonly scriptPath: string;
  readonly browserDirectory: string;
  unavailable<T>(observe: () => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

export function assertUnshadowedCodeWorkerFaultControls(environmentFile: string): void {
  if (/^\s*CodeGradingWorker__(?:BrowserDirectory|BrowserChannel)\s*=/im.test(environmentFile)) {
    throw new Error('The official worker proof cannot override browser controls already defined in .env. Keep that deployment separate from the isolated proof.');
  }
}

export async function assertCodeWorkerEnvironmentFile(path: string): Promise<void> {
  let content: string;
  try { content = await readFile(path, 'utf8'); }
  catch (error: unknown) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return;
    throw error;
  }
  assertUnshadowedCodeWorkerFaultControls(content);
}

async function requireFreePort(port: number, host: string): Promise<void> {
  await new Promise<void>((accept, reject) => {
    const probe = createServer();
    probe.once('error', () => reject(new Error('The official worker proof requires idle API/web ports; it cannot reuse or stop another stack.')));
    probe.listen({ port, host, exclusive: true }, () => probe.close((error) => error ? reject(error) : accept()));
  });
}

export async function requireIdleCoreCodingStack(environment: LearnerHostEnvironment): Promise<void> {
  for (const origin of [environment.webBaseUrl, environment.apiBaseUrl]) {
    const url = new URL(origin);
    assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || url.hostname.endsWith('.localhost'));
    assert.ok(['http:', 'https:'].includes(url.protocol) && !url.username && !url.password && !url.search && !url.hash && url.pathname === '/');
    const port = Number(url.port || (url.protocol === 'https:' ? 443 : 80));
    await requireFreePort(port, '127.0.0.1');
    await requireFreePort(port, '::1');
  }
}

/** Deployment fault control for this proof only; no production file is changed. */
export async function createCoreCodingWorkerControl(
  builtWorker: string, environment: LearnerHostEnvironment,
): Promise<CoreCodingWorkerControl> {
  await requireIdleCoreCodingStack(environment);
  const target = await realpath(builtWorker);
  assert.equal(basename(target), 'worker.mjs');
  assert.ok((await stat(target)).isFile());
  const digest = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
  const expectedHash = digest(await readFile(target));
  // Chrome's installed channel does not consume this cache directory, but
  // the deployment boundary still requires it to exist before starting Node.
  const directory = await mkdtemp(join(tmpdir(), 'coding-official-browser-'));
  let closed = false;
  let unavailable = false;
  return {
    scriptPath: target,
    browserDirectory: directory,
    async unavailable<T>(observe: () => Promise<T>): Promise<T> {
      assert.ok(!closed && !unavailable, 'Worker fault control is closed or already active.');
      assert.equal((await readdir(directory)).length, 0, 'The owned browser directory is no longer empty.');
      assert.equal(digest(await readFile(target)), expectedHash, 'The installed worker changed during the proof.');
      unavailable = true;
      let removed = false;
      try {
        await rmdir(directory);
        removed = true;
        return await observe();
      }
      finally {
        try { if (removed && !closed) await mkdir(directory, { mode: 0o700 }); }
        finally { unavailable = false; }
        assert.equal(digest(await readFile(target)), expectedHash, 'Fault injection modified the installed worker.');
      }
    },
    async close(): Promise<void> {
      if (closed) return;
      closed = true;
      await rm(directory, { recursive: true });
    },
  };
}
