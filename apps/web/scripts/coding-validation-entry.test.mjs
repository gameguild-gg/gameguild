// @ts-check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '../../..');
const commands = [
  ['pnpm', '--filter', '@game-guild/coding', 'typecheck'],
  ['pnpm', '--filter', '@game-guild/grading-adapter-code', 'typecheck'],
  ['pnpm', '--filter', '@game-guild/coding', 'test', '--maxWorkers=1'],
  ['pnpm', '--filter', '@game-guild/grading-adapter-code', 'test', '--maxWorkers=1'],
  ['pnpm', '--filter', '@game-guild/web', 'typecheck:coding:validation'],
  ['pnpm', '--filter', '@game-guild/web', 'test:coding:validation:catalog'],
  ['pnpm', '--filter', '@game-guild/web', 'exec', 'vitest', 'run',
    'src/lib/coding-assignment/code-contract-parity.test.ts',
    'src/lib/coding-assignment/coding-publication.test.ts', '--maxWorkers=1'],
  ['dotnet', 'test', 'apps/api/tests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests.csproj',
    '--no-restore', '-m:1', '-nr:false', '-warnaserror', '--', 'RunConfiguration.MaxCpuCount=1'],
];

async function entry() {
  /** @type {unknown} */
  const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  assert.ok(manifest && typeof manifest === 'object' && 'scripts' in manifest);
  const scripts = manifest.scripts;
  assert.ok(scripts && typeof scripts === 'object' && 'coding:validation:contracts' in scripts,
    'The planned root contract entry must be registered.');
  const value = scripts['coding:validation:contracts'];
  assert.ok(typeof value === 'string', 'The planned root contract entry must be registered.');
  return value;
}

/** @param {import('node:test').TestContext} context */
async function fixture(context) {
  const directory = await mkdtemp(join(tmpdir(), 'coding-contract-entry-'));
  context.after(() => rm(directory, { recursive: true, force: true }));
  const log = join(directory, 'calls.jsonl');
  const program = `#!${process.execPath}
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
const log = process.env.CODING_ENTRY_TEST_LOG;
const index = existsSync(log) ? readFileSync(log, 'utf8').trim().split('\\n').length : 0;
appendFileSync(log, JSON.stringify({ command: basename(process.argv[1]), args: process.argv.slice(2) }) + '\\n');
if (String(index) === process.env.CODING_ENTRY_TEST_FAIL_AT) {
  if (process.env.CODING_ENTRY_TEST_SIGNAL === '1') process.kill(process.pid, 'SIGTERM');
  else process.exit(7);
}
`;
  for (const name of ['pnpm', 'dotnet']) {
    await writeFile(join(directory, name), program, { mode: 0o700, flag: 'wx' });
  }
  /** @param {number} [failedIndex] @param {boolean} [signal] */
  async function run(failedIndex = -1, signal = false) {
    await rm(log, { force: true });
    const child = spawnSync('/bin/sh', ['-c', await entry()], {
      cwd: root, encoding: 'utf8', timeout: 15_000,
      env: { ...process.env, PATH: directory, CODING_ENTRY_TEST_LOG: log,
        CODING_ENTRY_TEST_FAIL_AT: String(failedIndex), CODING_ENTRY_TEST_SIGNAL: signal ? '1' : '0' },
    });
    assert.equal(child.error, undefined);
    /** @type {unknown[]} */
    const calls = (await readFile(log, 'utf8')).trim().split('\n').map(line => JSON.parse(line));
    return { child, calls };
  }
  return { run };
}

test('root contracts entry preserves the existing exact checks and bounded backend policy', async () => {
  assert.equal(await entry(), commands.map(command => command.join(' ')).join(' && '));
});

test('successful contract entry executes all eight existing commands serially', async context => {
  const f = await fixture(context);
  const { child, calls } = await f.run();
  assert.equal(child.status, 0);
  assert.equal(child.signal, null);
  assert.deepEqual(calls, commands.map(([command, ...args]) => ({ command, args })));
});

test('every failed contract position propagates its exit and never starts later checks', async context => {
  const f = await fixture(context);
  for (let index = 0; index < commands.length; index += 1) {
    const { child, calls } = await f.run(index);
    assert.equal(child.status, 7);
    assert.deepEqual(calls, commands.slice(0, index + 1).map(([command, ...args]) => ({ command, args })));
  }
});

test('a signalled check cannot continue to backend or return a successful command', async context => {
  const f = await fixture(context);
  const { child, calls } = await f.run(3, true);
  assert.equal(child.status, 143);
  assert.deepEqual(calls, commands.slice(0, 4).map(([command, ...args]) => ({ command, args })));
});
