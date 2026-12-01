import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

async function fixture(context) {
  const root = await mkdtemp(path.join(tmpdir(), 'coding-graphics-selection-'));
  context.after(() => rm(root, { recursive: true, force: true }));
  const baseline = path.join(root, 'default');
  await mkdir(baseline);
  await writeFile(path.join(baseline, 'manifest.json'), await readFile(new URL('../public/emception/manifest.json', import.meta.url)));
  return { root, baseline };
}

test('graphics proof keeps the frozen default when no candidate is selected', async context => {
  const { baseline } = await fixture(context);
  const { resolveGraphicsToolchain } = await import('./coding-graphics-toolchain-support.mjs');
  const selected = await resolveGraphicsToolchain(baseline, {});
  assert.equal(selected.directory, baseline);
  assert.equal(selected.selection.kind, 'published-default');
  assert.match(selected.selection.manifestHash, /^[a-f0-9]{64}$/);
});

for (const value of ['', '   ']) {
  test(`graphics proof refuses an empty candidate selection ${JSON.stringify(value)}`, async context => {
    const { baseline } = await fixture(context);
    const { resolveGraphicsToolchain } = await import('./coding-graphics-toolchain-support.mjs');
    await assert.rejects(resolveGraphicsToolchain(baseline, { EMCEPTION_GRAPHICS_CANDIDATE_DIR: value }), /candidate/);
  });
}

test('graphics proof cannot fall back to the default for a missing candidate', async context => {
  const { baseline, root } = await fixture(context);
  const { resolveGraphicsToolchain } = await import('./coding-graphics-toolchain-support.mjs');
  await assert.rejects(resolveGraphicsToolchain(baseline, { EMCEPTION_GRAPHICS_CANDIDATE_DIR: path.join(root, 'missing') }), { code: 'ENOENT' });
});

test('graphics proof cannot relabel the default directory as a candidate', async context => {
  const { baseline } = await fixture(context);
  const { resolveGraphicsToolchain } = await import('./coding-graphics-toolchain-support.mjs');
  await assert.rejects(resolveGraphicsToolchain(baseline, { EMCEPTION_GRAPHICS_CANDIDATE_DIR: baseline }), /different/);
});

test('graphics proof refuses a candidate derived from another parent', async context => {
  const { baseline, root } = await fixture(context);
  const directory = path.join(root, 'candidate');
  await mkdir(directory);
  await writeFile(path.join(directory, 'candidate.json'), JSON.stringify({ schemaVersion: 1, parentManifestHash: 'f'.repeat(64) }));
  const { resolveGraphicsToolchain } = await import('./coding-graphics-toolchain-support.mjs');
  await assert.rejects(resolveGraphicsToolchain(baseline, { EMCEPTION_GRAPHICS_CANDIDATE_DIR: directory }), /parent/);
});
