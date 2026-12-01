import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const repo = resolve(root, '../../..');
const retired = ['emception/grading', 'artifacts/grading/runtime', 'CODE_EXECUTOR_BASELINE'];
const ignored = new Set(['node_modules', 'dist', 'bin', 'obj', 'test-results', '.cache']);

function assertCurrentPaths(source: string): void {
  const normalized = source.replaceAll('\\', '/').replace(/\/+/g, '/');
  for (const fragment of retired) assert.ok(!normalized.includes(fragment), `Retired executable path: ${fragment}`);
}

function liveFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return ignored.has(entry.name) ? [] : liveFiles(path);
    return /\.(?:[cm]?[jt]sx?|json|ya?ml)$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name) ? [path] : [];
  });
}

test('EMC-MIGRATION-SOURCE: product grading no longer exists in the independent tool', () => {
  assert.equal(existsSync(join(repo, 'tools/emception/grading')), false);
});

test('EMC-MIGRATION-CONSUMERS: current scripts, workflows and SDK consumers have no retired paths', () => {
  const directories = ['apps/web/scripts', '.github/workflows', 'scripts/ci',
    'tools/emception/packages', 'tools/emception/scripts', 'packages/features/coding-surface/src'];
  let count = 0;
  for (const directory of directories) {
    for (const file of liveFiles(join(repo, directory))) {
      assert.doesNotThrow(() => assertCurrentPaths(readFileSync(file, 'utf8')), file);
      count++;
    }
  }
  assert.ok(count > 100);
});

test('EMC-MIGRATION-RUNNER: native proofs cannot select the retired baseline worker', () => {
  for (const file of ['runtime-extraction.test.mts', 'runtime-api.test.mts']) {
    assertCurrentPaths(readFileSync(join(root, 'tests', file), 'utf8'));
  }
});

test('EMC-MIGRATION-ARCHIVES: moved lock copies retain their captured identities', () => {
  for (const [file, expected] of [
    ['code-v1-lock.json', 'eb7e07aacb067ae32910fbebcb3762902da756b1a7ce64746f14f77a25057720'],
    ['code-v2-lock.json', '405e9f1fdd936ba31e11247fa1f901eaee24c4fcf641e343505df75c3d539b37'],
  ] as const) {
    const bytes = readFileSync(join(root, 'frozen-toolchains', file));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected);
  }
});

for (const source of [
  'import x from "../../tools/emception/grading/toolchain-binding.mjs";',
  'const runtime = "tools/emception/artifacts/grading/runtime";',
  'const runtime = "tools\\emception\\artifacts\\grading\\runtime";',
  'const baseline = process.env.CODE_EXECUTOR_BASELINE;',
]) {
  test(`EMC-MIGRATION-NEGATIVE: rejects ${source}`, () => assert.throws(() => assertCurrentPaths(source)));
}

test('EMC-MIGRATION-CURRENT: accepts the package and independent public SDK paths', () => {
  assertCurrentPaths('import x from "@game-guild/grading-executor-code/toolchain-binding";');
  assertCurrentPaths('const worker = "packages/features/grading-executor-code/dist/node/worker.mjs";');
  assertCurrentPaths('import { runTests } from "emception/testing";');
});
