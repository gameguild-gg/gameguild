import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { brotliCompressSync } from 'node:zlib';
import { createDeterministicTar } from '../lib/deterministic-tar.ts';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const wasm = Buffer.from([0, 97, 115, 109, 1, 0, 0, 0]);

async function fixture(context) {
  const root = await mkdtemp(path.join(tmpdir(), 'emception-canvas-candidate-'));
  context.after(() => rm(root, { recursive: true, force: true }));
  const baseDirectory = path.join(root, 'base');
  const buildRoot = path.join(root, 'build');
  const outputDirectory = path.join(root, 'candidate');
  const pair = ['/usr/lib/emscripten/sdl3-runtime.mjs', '/usr/lib/emscripten/sdl3-runtime.wasm'];
  const archive = '/usr/lib/cache/libSDL3.a';
  const files = {
    [pair[0]]: Buffer.from('old glue'), [pair[1]]: wasm,
    [archive]: Buffer.from('old static library'), '/usr/include/SDL3/SDL.h': Buffer.from('unchanged header'),
  };
  const entries = {};
  const bundles = {};
  for (const [name, paths] of [['runtime', pair], ['sdl3', [archive, '/usr/include/SDL3/SDL.h']]]) {
    const data = brotliCompressSync(createDeterministicTar(paths.map(file => ({ path: file, data: files[file] }))));
    const filename = path.join(baseDirectory, 'usr/lib', `${name}.tar.br`);
    await mkdir(path.dirname(filename), { recursive: true });
    await writeFile(filename, data);
    bundles[name] = { files: paths, url: `/cdn/usr/lib/${name}.tar.br`, size: data.length, hash: hash(data) };
    for (const file of paths) entries[file] = { size: files[file].length, hash: hash(files[file]), bundle: name, executable: false, priority: 'normal' };
  }
  entries['/usr/lib/libSDL3.a'] = { symlink: archive };
  const manifest = {
    schemaVersion: 2, version: 2, artifactVersion: '4.5.2', runtimeAbi: 'emception-browser-v1',
    patchSetVersion: 'emception-glue-v5', buildFingerprint: 'a'.repeat(64),
    toolchainLockHash: 'b'.repeat(64), buildReceiptHash: 'c'.repeat(64),
    sourceProvenance: { sdl3: { version: 'emsdk-5.0.7', sha256: 'd'.repeat(64) } },
    generated: '1970-01-01T00:00:00Z', baseUrl: '/cdn',
    toolVersions: { pythonMajorMinor: '3.13', pythonMajorMinorCompact: '313' },
    profiles: { 'sdl3-runtime': { kind: 'canvas-runtime', glue: pair[0], wasm: pair[1], profileHash: hash(`${entries[pair[0]].hash}:${entries[pair[1]].hash}`), imports: [], exports: [] } },
    files: entries, bundles,
  };
  const baseBytes = Buffer.from(JSON.stringify(manifest));
  await writeFile(path.join(baseDirectory, 'manifest.json'), baseBytes);
  await writeFile(path.join(baseDirectory, 'brotli_wasm.js'), 'base decoder');
  await writeFile(path.join(baseDirectory, 'brotli_wasm.wasm'), wasm);
  const replacements = {};
  const outputs = {};
  // Use the canonical patcher's supported source shape rather than stubbing it.
  const runtimeFixture = await readFile(new URL('./fixtures/canvas-runtime-input.mjs.txt', import.meta.url), 'utf8');
  for (const [file, data] of [[pair[0], runtimeFixture], [pair[1], wasm], [archive, 'new static library']]) {
    const relative = `artifacts/toolchain/sysroot${file}`;
    const destination = path.join(buildRoot, relative);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, data);
    replacements[file] = destination;
    outputs[relative] = hash(data);
  }
  const recipe = { schemaVersion: 1, name: 'sdl3', lockHash: manifest.toolchainLockHash, recipeHash: 'e'.repeat(64), outputs };
  const receiptFile = path.join(buildRoot, 'artifacts/toolchain/receipts/sdl3.json');
  await mkdir(path.dirname(receiptFile), { recursive: true });
  await writeFile(receiptFile, JSON.stringify(recipe));
  await writeFile(path.join(buildRoot, 'source.ts'), 'source patch');
  const options = { baseDirectory, outputDirectory, buildRoot, recipeName: 'sdl3', replacements, sourceFiles: ['source.ts'] };
  return { root, options, manifest, baseBytes, parentHash: hash(baseBytes), pair, archive, receiptFile, recipe };
}

test('canvas candidate derives new identities from canonical outputs and preserves the base', async context => {
  const setup = await fixture(context);
  const { createCanvasToolchainCandidate, verifyCanvasToolchainCandidate } = await import('../lib/canvas-candidate.ts');
  const result = await createCanvasToolchainCandidate(setup.options);
  assert.equal(result.parentManifestHash, setup.parentHash);
  assert.notEqual(result.manifestHash, setup.parentHash);
  assert.notEqual(result.manifest.buildFingerprint, setup.manifest.buildFingerprint);
  assert.notEqual(result.manifest.buildReceiptHash, setup.manifest.buildReceiptHash);
  assert.equal(result.manifest.runtimeAbi, setup.manifest.runtimeAbi);
  assert.equal(result.manifest.toolchainLockHash, setup.manifest.toolchainLockHash);
  assert.notEqual(result.manifest.files[setup.archive].hash, setup.manifest.files[setup.archive].hash);
  assert.deepEqual(result.manifest.files['/usr/lib/libSDL3.a'], { symlink: setup.archive });
  assert.deepEqual(result.manifest.files['/usr/include/SDL3/SDL.h'], setup.manifest.files['/usr/include/SDL3/SDL.h']);
  assert.notEqual(result.manifest.files[setup.pair[0]].hash, hash(await readFile(setup.options.replacements[setup.pair[0]])), 'canonical canvas glue transformations must run');
  assert.equal(result.manifest.profiles['sdl3-runtime'].profileHash, hash(`${result.manifest.files[setup.pair[0]].hash}:${result.manifest.files[setup.pair[1]].hash}`));
  assert.deepEqual(result.manifest.profiles['sdl3-runtime'].imports, []);
  assert.equal((await verifyCanvasToolchainCandidate(result.directory, setup.parentHash)).manifestHash, result.manifestHash);
  assert.deepEqual(await readFile(path.join(setup.options.baseDirectory, 'manifest.json')), setup.baseBytes);
  assert.equal((await readdir(setup.options.outputDirectory)).includes('candidate.json'), true);
});

for (const [name, alter, pattern] of [
  ['empty replacements', setup => { setup.options.replacements = {}; }, /replacement/],
  ['in-place destination', setup => { setup.options.outputDirectory = setup.options.baseDirectory; }, /output/],
  ['output inside base', setup => { setup.options.outputDirectory = path.join(setup.options.baseDirectory, 'nested'); }, /output/],
  ['incomplete runtime pair', setup => { delete setup.options.replacements[setup.pair[1]]; }, /pair/],
  ['unknown replacement', setup => { setup.options.replacements['/absent.a'] = setup.options.replacements[setup.archive]; }, /replacement/],
  ['parent profile hash', setup => { setup.manifest.profiles['sdl3-runtime'].profileHash = 'f'.repeat(64); }, /profile/],
  ['different lock', setup => { setup.recipe.lockHash = 'f'.repeat(64); }, /lock/],
  ['stale recipe output', setup => { setup.recipe.outputs[`artifacts/toolchain/sysroot${setup.archive}`] = 'f'.repeat(64); }, /recipe output/],
]) {
  test(`canvas candidate rejects ${name}`, async context => {
    const setup = await fixture(context);
    alter(setup);
    await writeFile(path.join(setup.options.baseDirectory, 'manifest.json'), JSON.stringify(setup.manifest));
    await writeFile(setup.receiptFile, JSON.stringify(setup.recipe));
    const { createCanvasToolchainCandidate } = await import('../lib/canvas-candidate.ts');
    await assert.rejects(createCanvasToolchainCandidate(setup.options), pattern);
  });
}

for (const [name, alter, pattern] of [
  ['wrong parent', async setup => { setup.parentHash = 'f'.repeat(64); }, /parent/],
  ['missing manifest', async setup => { await rm(path.join(setup.options.outputDirectory, 'manifest.json')); }, /ENOENT/],
  ['changed manifest', async setup => { await writeFile(path.join(setup.options.outputDirectory, 'manifest.json'), '{}'); }, /manifest/],
  ['changed receipt', async setup => { await writeFile(path.join(setup.options.outputDirectory, 'candidate-receipt.json'), '{}'); }, /receipt/],
  ['changed bundle', async setup => { await writeFile(path.join(setup.options.outputDirectory, 'usr/lib/sdl3.tar.br'), 'bad'); }, /bundle/],
]) {
  test(`canvas candidate selection rejects ${name}`, async context => {
    const setup = await fixture(context);
    const { createCanvasToolchainCandidate, verifyCanvasToolchainCandidate } = await import('../lib/canvas-candidate.ts');
    await createCanvasToolchainCandidate(setup.options);
    await alter(setup);
    await assert.rejects(verifyCanvasToolchainCandidate(setup.options.outputDirectory, setup.parentHash), pattern);
  });
}

for (const [name, alter, pattern] of [
  ['incompatible ABI', manifest => { manifest.runtimeAbi = 'incompatible-abi'; }, /ABI/],
  ['incorrect profile hash', manifest => { manifest.profiles['sdl3-runtime'].profileHash = 'f'.repeat(64); }, /profile/],
  ['missing paired WASM', manifest => { delete manifest.files['/usr/lib/emscripten/sdl3-runtime.wasm']; }, /missing release file/],
]) {
  test(`candidate selection rejects ${name} even with an updated selector hash`, async context => {
    const setup = await fixture(context);
    const { createCanvasToolchainCandidate, verifyCanvasToolchainCandidate } = await import('../lib/canvas-candidate.ts');
    await createCanvasToolchainCandidate(setup.options);
    const manifestFile = path.join(setup.options.outputDirectory, 'manifest.json');
    const manifest = JSON.parse(await readFile(manifestFile, 'utf8'));
    alter(manifest);
    const bytes = JSON.stringify(manifest);
    await writeFile(manifestFile, bytes);
    await writeFile(path.join(setup.options.outputDirectory, 'candidate.json'), JSON.stringify({ schemaVersion: 1, parentManifestHash: setup.parentHash, manifestHash: hash(bytes) }));
    await assert.rejects(verifyCanvasToolchainCandidate(setup.options.outputDirectory, setup.parentHash), pattern);
  });
}

test('candidate preserves and reports an unmapped entry already present in the base archive', async context => {
  const setup = await fixture(context);
  const file = `/usr/lib/emscripten/${'long-directory/'.repeat(6)}header.h`;
  const opaque = Buffer.from('unchanged source bytes with a pre-existing truncated archive path');
  const files = [
    { path: setup.pair[0], data: Buffer.from('old glue') },
    { path: setup.pair[1], data: wasm },
    // Keep the historical malformed name independent of the repaired writer.
    { path: file.slice(0, 101), data: opaque },
  ];
  const data = brotliCompressSync(createDeterministicTar(files));
  await writeFile(path.join(setup.options.baseDirectory, 'usr/lib/runtime.tar.br'), data);
  setup.manifest.files[file] = { hash: hash(opaque), size: opaque.length, executable: false, bundle: 'runtime', priority: 'normal' };
  setup.manifest.bundles.runtime.files.push(file);
  setup.manifest.bundles.runtime.hash = hash(data);
  setup.manifest.bundles.runtime.size = data.length;
  await writeFile(path.join(setup.options.baseDirectory, 'manifest.json'), JSON.stringify(setup.manifest));
  const { createCanvasToolchainCandidate, verifyCanvasToolchainCandidate } = await import('../lib/canvas-candidate.ts');
  const result = await createCanvasToolchainCandidate(setup.options);
  const receipt = JSON.parse(await readFile(path.join(setup.options.outputDirectory, 'candidate-receipt.json'), 'utf8'));
  assert.equal(receipt.fullBaseCatalogVerified, false);
  assert.deepEqual(receipt.baseCatalogWarnings.runtime, [`/${file.slice(1, 101)}`]);
  assert.deepEqual(result.manifest.files[file], setup.manifest.files[file]);
  await verifyCanvasToolchainCandidate(result.directory, result.parentManifestHash);
});

test('candidate preserves a valid prefixed USTAR entry without imposing the old name-only limit', async context => {
  const setup = await fixture(context);
  const file = `/usr/lib/emscripten/${'long-directory/'.repeat(6)}header.h`;
  const content = Buffer.from('correctly named source content');
  const data = brotliCompressSync(createDeterministicTar([
    { path: setup.pair[0], data: Buffer.from('old glue') },
    { path: setup.pair[1], data: wasm },
    { path: file, data: content },
  ]));
  await writeFile(path.join(setup.options.baseDirectory, 'usr/lib/runtime.tar.br'), data);
  setup.manifest.files[file] = { hash: hash(content), size: content.length, executable: false, bundle: 'runtime', priority: 'normal' };
  setup.manifest.bundles.runtime.files.push(file);
  setup.manifest.bundles.runtime.hash = hash(data);
  setup.manifest.bundles.runtime.size = data.length;
  await writeFile(path.join(setup.options.baseDirectory, 'manifest.json'), JSON.stringify(setup.manifest));
  const { createCanvasToolchainCandidate, verifyCanvasToolchainCandidate } = await import('../lib/canvas-candidate.ts');
  const result = await createCanvasToolchainCandidate(setup.options);
  const receipt = JSON.parse(await readFile(path.join(setup.options.outputDirectory, 'candidate-receipt.json'), 'utf8'));
  assert.deepEqual(receipt.baseCatalogWarnings.runtime, []);
  assert.deepEqual(result.manifest.files[file], setup.manifest.files[file]);
  await verifyCanvasToolchainCandidate(result.directory, result.parentManifestHash);
});
