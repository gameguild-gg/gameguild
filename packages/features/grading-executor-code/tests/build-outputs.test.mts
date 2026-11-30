import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import test from 'node:test';
import { z } from 'zod';
import { importViolations } from './import-boundary.ts';

const root = resolve(import.meta.dirname, '..');
const digest = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const receiptSchema = z.strictObject({
  schemaVersion: z.literal(1),
  sdkEntries: z.record(z.string(), z.strictObject({ path: z.string(), sha256: hash })),
  browserBundleHash: hash, nodeWorkerHash: hash,
});

test('build output binds public SDK entries and independent JavaScript Node/browser artifacts', async () => {
  const receipt = receiptSchema.parse(JSON.parse(await readFile(resolve(root, 'dist/build-receipt.json'), 'utf8')));
  assert.deepEqual(Object.keys(receipt.sdkEntries), ['emception', 'emception/testing', '@gameguild/emception-browser']);
  for (const entry of Object.values(receipt.sdkEntries)) {
    assert.equal(digest(await readFile(resolve(root, entry.path))), entry.sha256);
    assert.ok(entry.path.includes('/dist/'));
  }
  const worker = resolve(root, 'dist/node/worker.mjs');
  const source = await readFile(worker, 'utf8');
  assert.equal(digest(Buffer.from(source)), receipt.nodeWorkerHash);
  assert.equal(digest(await readFile(resolve(root, 'dist/runtime/grading.js'))), receipt.browserBundleHash);
  assert.deepEqual(importViolations(source, worker, resolve(root, 'dist/node'), new Set(['@playwright/test', 'zod'])), []);
  assert.equal(source.includes("from './src/contracts.ts'"), false);
});
