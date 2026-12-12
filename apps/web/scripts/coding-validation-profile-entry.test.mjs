// @ts-check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '../../..');

/** @param {'smoke' | 'full'} name */
async function entry(name) {
  /** @type {unknown} */ const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  assert.ok(manifest && typeof manifest === 'object' && 'scripts' in manifest);
  const scripts = manifest.scripts;
  assert.ok(scripts && typeof scripts === 'object');
  const key = `coding:validation:${name}`;
  assert.ok(key in scripts, `The planned ${key} test recipe must be registered.`);
  /** @type {unknown} */ const value = Reflect.get(scripts, key);
  assert.equal(typeof value, 'string');
  assert.ok(typeof value === 'string');
  return value;
}

/** @param {import('node:test').TestContext} context */
async function fixture(context) {
  const directory = await mkdtemp(join(tmpdir(), 'coding-profile-entry-test-'));
  context.after(() => rm(directory, { recursive: true, force: true }));
  const log = join(directory, 'call.json');
  await writeFile(join(directory, 'node'), `#!${process.execPath}
import { writeFileSync } from 'node:fs';
writeFileSync(process.env.CODING_PROFILE_ENTRY_TEST_LOG, JSON.stringify(process.argv.slice(2)));
if (process.env.CODING_PROFILE_ENTRY_TEST_SIGNAL === '1') process.kill(process.pid, 'SIGTERM');
else process.exit(Number(process.env.CODING_PROFILE_ENTRY_TEST_EXIT));
`, { mode: 0o700, flag: 'wx' });
  /** @param {'smoke' | 'full'} name @param {number} exitCode @param {boolean} [signal] */
  async function run(name, exitCode, signal = false) {
    const child = spawnSync('/bin/sh', ['-c', await entry(name)], { cwd: root, encoding: 'utf8', timeout: 15_000,
      env: { ...process.env, PATH: directory, CODING_PROFILE_ENTRY_TEST_LOG: log,
        CODING_PROFILE_ENTRY_TEST_EXIT: String(exitCode), CODING_PROFILE_ENTRY_TEST_SIGNAL: signal ? '1' : '0' } });
    assert.equal(child.error, undefined);
    /** @type {unknown} */ const args = JSON.parse(await readFile(log, 'utf8'));
    return { child, args };
  }
  return { run };
}

for (const name of /** @type {const} */ (['smoke', 'full'])) {
  test(`root ${name} recipe invokes only the owned test entry with its explicit profile`, async context => {
    assert.equal(await entry(name), `node apps/web/scripts/coding-validation-profile-entry.mts ${name}`);
    const f = await fixture(context);
    const { child, args } = await f.run(name, 0);
    assert.equal(child.status, 0);
    assert.equal(child.signal, null);
    assert.deepEqual(args, ['apps/web/scripts/coding-validation-profile-entry.mts', name]);
  });

  test(`root ${name} recipe cannot hide a nonzero test result`, async context => {
    const f = await fixture(context);
    for (const code of [1, 7, 130, 143]) {
      const { child } = await f.run(name, code);
      assert.equal(child.status, code);
    }
  });

  test(`root ${name} recipe preserves process termination instead of continuing`, async context => {
    const f = await fixture(context);
    assert.equal((await f.run(name, 0, true)).child.status, 143);
  });
}
