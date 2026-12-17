/** @file Contract test for scripts/api-client-fetch.mjs (raw-fetch ratchet, issue #1587). */

import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

const run = promisify(execFile);
const script = resolve(dirname(fileURLToPath(import.meta.url)), '../../api-client-fetch.mjs');
const trees = [];

async function fixtureTree({ sources = {}, baseline = { $comment: 'test', allow: {} } } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'api-client-fetch-'));
  trees.push(root);
  await mkdir(join(root, 'scripts'), { recursive: true });
  await mkdir(join(root, 'apps/web/src'), { recursive: true });
  await writeFile(join(root, 'scripts/api-client-fetch-baseline.json'), JSON.stringify(baseline));
  for (const [path, content] of Object.entries(sources)) {
    const target = join(root, 'apps/web', path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  }
  return root;
}

async function ratchet(root, args = ['--check']) {
  try {
    const { stdout } = await run(process.execPath, [script, ...args], {
      env: { ...process.env, API_CLIENT_FETCH_ROOT: root },
    });
    return { code: 0, output: stdout };
  } catch (error) {
    return { code: error.code, output: `${error.stdout ?? ''}${error.stderr ?? ''}` };
  }
}

afterEach(() => {
  trees.length = 0;
});

const callers = (count) => `${Array.from({ length: count }, (_, i) => `export const a${i} = () => fetch('/x');`).join('\n')}\n`;

describe('api-client-fetch ratchet', () => {
  it('passes when every call site is recorded with a note', async () => {
    const root = await fixtureTree({
      sources: { 'src/lib/a.ts': callers(2) },
      baseline: { $comment: 'test', allow: { 'src/lib/a.ts': { fetch: 2, note: 'third-party: example' } } },
    });

    assert.equal((await ratchet(root)).code, 0);
  });

  it('fails on an unlisted fetch call', async () => {
    const root = await fixtureTree({ sources: { 'src/lib/a.ts': callers(1) } });

    const { code, output } = await ratchet(root);
    assert.equal(code, 1);
    assert.match(output, /new raw fetch in src\/lib\/a\.ts:1/);
  });

  it('fails when a recorded file gains another call', async () => {
    const root = await fixtureTree({
      sources: { 'src/lib/a.ts': callers(2) },
      baseline: { $comment: 'test', allow: { 'src/lib/a.ts': { fetch: 1, note: 'third-party: example' } } },
    });

    const { code, output } = await ratchet(root);
    assert.equal(code, 1);
    assert.match(output, /1 recorded fetch\(\) calls, 2 now/);
  });

  it('fails on a stale baseline entry so the list shrinks with the code', async () => {
    const root = await fixtureTree({
      baseline: { $comment: 'test', allow: { 'src/lib/gone.ts': { fetch: 1, note: 'third-party: example' } } },
    });

    const { code, output } = await ratchet(root);
    assert.equal(code, 1);
    assert.match(output, /baseline entry is stale/);
  });

  it('rejects a note that is not an accepted out-of-scope category', async () => {
    const root = await fixtureTree({
      sources: { 'src/lib/a.ts': callers(1) },
      baseline: { $comment: 'test', allow: { 'src/lib/a.ts': { fetch: 1, note: 'backend: direct API call' } } },
    });

    const { code, output } = await ratchet(root);
    assert.equal(code, 1);
    assert.match(output, /note must start with "third-party:" or "browser asset:"/);
  });

  it('fails on a baseline entry without a note', async () => {
    const root = await fixtureTree({
      sources: { 'src/lib/a.ts': callers(1) },
      baseline: { $comment: 'test', allow: { 'src/lib/a.ts': { fetch: 1, note: '' } } },
    });

    const { code, output } = await ratchet(root);
    assert.equal(code, 1);
    assert.match(output, /baseline entry without a note/);
  });

  it('counts globalThis.fetch and comment-interrupted calls, not member calls', async () => {
    const root = await fixtureTree({
      sources: {
        // One globalThis.fetch, one fetch with an inline comment before the
        // parenthesis, and one http.fetch that must NOT count.
        'src/lib/a.ts':
          "export const a = () => globalThis.fetch('/x');\n" +
          "export const b = () => fetch /* why */ ('/y');\n" +
          "export const c = () => http.fetch('/z');\n",
      },
      baseline: {
        $comment: 'test',
        allow: { 'src/lib/a.ts': { fetch: 2, note: 'third-party: example' } },
      },
    });

    assert.equal((await ratchet(root)).code, 0);
  });

  it('ignores fetch mentions inside comments', async () => {
    const root = await fixtureTree({
      sources: {
        'src/lib/a.ts': "// a profile fetch (read-only)\n/* a failing fetch (e.g. 401) */\nexport const a = 1;\n",
      },
    });

    assert.equal((await ratchet(root)).code, 0);
  });

  it('ignores test files and `.fetch()` method calls', async () => {
    const root = await fixtureTree({
      sources: {
        'src/lib/a.test.ts': callers(3),
        'src/lib/b.ts': "export const b = () => http.fetch('/x');\n",
      },
    });

    assert.equal((await ratchet(root)).code, 0);
  });

  it('--update records call sites and demands a note for new ones', async () => {
    const root = await fixtureTree({ sources: { 'src/lib/a.ts': callers(1) } });

    const first = await ratchet(root, ['--update']);
    assert.equal(first.code, 1);
    assert.match(first.output, /Add a note for 1 new entry/);

    const baseline = JSON.parse(await readFile(join(root, 'scripts/api-client-fetch-baseline.json'), 'utf8'));
    assert.deepEqual(baseline.allow['src/lib/a.ts'], { fetch: 1, note: '' });

    baseline.allow['src/lib/a.ts'].note = 'third-party: example';
    await writeFile(join(root, 'scripts/api-client-fetch-baseline.json'), JSON.stringify(baseline));
    assert.equal((await ratchet(root)).code, 0);
  });
});
