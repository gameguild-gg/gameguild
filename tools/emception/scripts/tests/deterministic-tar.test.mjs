import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { Parser } from 'tar';

import { createDeterministicTar } from '../lib/deterministic-tar.ts';

test('createDeterministicTar emits stable metadata and bytes', () => {
  const entries = [
    { path: '/usr/bin/tool', data: new TextEncoder().encode('tool'), executable: true },
    { path: '/usr/include/tool.h', data: new TextEncoder().encode('#define TOOL 1\n') },
  ];
  const first = createDeterministicTar(entries);
  const second = createDeterministicTar(entries);

  assert.equal(first.subarray(136, 148).toString('utf8'), '00000000000\0');
  assert.equal(createHash('sha256').update(first).digest('hex'), createHash('sha256').update(second).digest('hex'));
  assert.deepEqual(first, second);
  assert.equal(createHash('sha256').update(first).digest('hex'), '3ca3fd6d4d1cec061cbb2170b511df331a070963f62b36ed82b2d7251359ba09');
});

async function parse(bytes) {
  return new Promise((resolve, reject) => {
    const result = [];
    const parser = new Parser({ strict: true, onReadEntry(entry) {
      const chunks = [];
      entry.on('data', chunk => chunks.push(chunk));
      entry.on('end', () => result.push({ path: entry.path, data: Buffer.concat(chunks), mode: entry.mode, mtime: entry.mtime?.getTime() }));
    } });
    parser.on('error', reject);
    parser.on('end', () => resolve(result));
    parser.end(bytes);
  });
}

for (const name of [
  'usr/lib/emscripten/system/lib/compiler-rt/lib/sanitizer_common/sanitizer_common_interceptors_memintrinsics.inc',
  `${'p'.repeat(155)}/${'n'.repeat(100)}`,
  `${'p'.repeat(120)}/nested/${'n'.repeat(90)}`,
  `usr/${'\u00e9'.repeat(60)}/${'\u03bb'.repeat(40)}.h`,
  `usr/${'n'.repeat(96)}`,
]) {
  test(`USTAR preserves complete UTF-8 name ${Buffer.byteLength(name)} bytes`, async () => {
    const data = new Uint8Array(513).map((_, index) => index % 256);
    const bytes = createDeterministicTar([{ path: `/${name}`, data, executable: true }]);
    const [entry] = await parse(bytes);
    assert.equal(entry.path, name);
    assert.deepEqual(entry.data, Buffer.from(data));
    assert.equal(entry.mode & 0o777, 0o755);
    assert.equal(entry.mtime, 0);
    assert.deepEqual(bytes, createDeterministicTar([{ path: name, data, executable: true }]));
  });
}

test('two long file names with the same first 100 bytes cannot collide', async () => {
  const prefix = `usr/${'directory/'.repeat(11)}`;
  const names = [`${prefix}first.h`, `${prefix}second.h`];
  const bytes = createDeterministicTar(names.map((name, index) => ({ path: name, data: new Uint8Array([index]) })));
  const parsed = await parse(bytes);
  assert.deepEqual(parsed.map(entry => entry.path), names);
  assert.deepEqual(parsed.map(entry => [...entry.data]), [[0], [1]]);
});

for (const name of ['', '/', '../escape', '/usr/../escape', 'usr//file', 'usr/./file', 'usr\\file', 'usr/file\0suffix', 'usr/\ud800.h', 'n'.repeat(101), `${'p'.repeat(156)}/${'n'.repeat(100)}`, `usr/${'\u00e9'.repeat(51)}`]) {
  test(`USTAR refuses unrepresentable or unsafe path ${JSON.stringify(name)}`, () => {
    assert.throws(() => createDeterministicTar([{ path: name, data: new Uint8Array() }]), /path|USTAR/i);
  });
}

test('USTAR refuses duplicate normalized paths instead of replacing an archive entry', () => {
  assert.throws(() => createDeterministicTar([
    { path: '/usr/header.h', data: new Uint8Array([1]) },
    { path: 'usr/header.h', data: new Uint8Array([2]) },
  ]), /duplicate/i);
});

test('bundle recipe invalidates receipts from the name-truncating writer only', async () => {
  const { TOOLCHAIN_RECIPES } = await import('../toolchain/recipes.ts');
  assert.equal(TOOLCHAIN_RECIPES.bundles.cacheKey, 'bundles:ustar-prefix-v2');
  assert.deepEqual(TOOLCHAIN_RECIPES.bundles.dependencies, ['manifest', 'brotli']);
  assert.deepEqual(TOOLCHAIN_RECIPES.bundles.outputs, ['artifacts/toolchain/release/cdn/manifest.json']);
});
