import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { FRONTEND_BUNDLES } from './compiler-preparation-contract.ts';
import { createCompilerPreparationProbe, selectCompilerBundleTargets } from './compiler-preparation-probe.ts';
import { assertPreparationRequests } from './compiler-preparation-oracle.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
function manifestFixture() {
  const files = {};
  const bundles = {};
  const bytes = new Map();
  for (const [index, bundle] of FRONTEND_BUNDLES.entries()) {
    const path = bundle === 'clang' ? '/usr/lib/clang.wasm' : `/usr/${bundle}/file`;
    const data = Uint8Array.of(index + 1, 42);
    files[path] = { bundle, size: data.length, hash: hash(data) };
    bundles[bundle] = { url: `/cdn/${bundle}.tar.br`, files: [path], size: 1, hash: '1'.repeat(64) };
    bytes.set(path, data);
  }
  return { manifest: { files, bundles }, bytes };
}

test('bundle selection is deterministic, manifest-bound and prefers the actual clang WASM', () => {
  const { manifest } = manifestFixture();
  manifest.files['/usr/lib/clang.mjs'] = { bundle: 'clang', size: 1, hash: '2'.repeat(64) };
  const before = structuredClone(manifest);
  const targets = selectCompilerBundleTargets(manifest);
  assert.deepEqual(targets.map(target => target.bundle), FRONTEND_BUNDLES);
  assert.equal(targets[0].path, '/usr/lib/clang.wasm');
  for (const target of targets) {
    assert.equal(target.url, manifest.bundles[target.bundle].url);
    assert.equal(target.sha256, manifest.files[target.path].hash);
    assert.equal(target.byteLength, manifest.files[target.path].size);
  }
  assert.deepEqual(manifest, before);
});

for (const [name, change] of [
  ['missing bundle', m => { delete m.bundles.imgui; }],
  ['missing URL', m => { m.bundles.imgui.url = ''; }],
  ['absent file', m => { delete m.files['/usr/imgui/file']; }],
  ['missing clang wasm', m => { delete m.files['/usr/lib/clang.wasm']; }],
  ['missing hash', m => { delete m.files['/usr/lib/clang.wasm'].hash; }],
  ['invalid size', m => { m.files['/usr/lib/clang.wasm'].size = NaN; }],
  ['empty file', m => { m.files['/usr/lib/clang.wasm'].size = 0; }],
  ['symlink instead of bytes', m => { m.files['/usr/lib/clang.wasm'].symlink = '/other'; }],
]) test(`bundle selection refuses ${name} instead of weakening the workload`, () => {
  const { manifest } = manifestFixture();
  change(manifest);
  assert.throws(() => selectCompilerBundleTargets(manifest));
});

function fixture({ createError, createWait, readError, runError, disposeError, invalidFile, exitCode = 0, timedOut = false,
  stdout = 'clang version 23.0.0\nTarget: wasm32-unknown-emscripten\n' } = {}) {
  const { manifest, bytes } = manifestFixture();
  const targets = selectCompilerBundleTargets(manifest);
  const calls = [];
  const preset = { bundlesToPreload: ['llvm', 'sdl3', 'imgui'] };
  const probe = createCompilerPreparationProbe({ targets, preset, create: async options => {
    calls.push(['create', options]);
    if (createError) throw createError;
    await createWait;
    return {
      workspace: { async readFile(path) {
        calls.push(['read', path]);
        if (readError) throw readError;
        return invalidFile ? Uint8Array.of(1) : bytes.get(path);
      } },
      async run(...args) {
        calls.push(['run', ...args]);
        if (runError) throw runError;
        return { exitCode, timedOut, stdout, stderr: exitCode ? 'actual error' : '' };
      },
      dispose() { calls.push(['dispose']); if (disposeError) throw disposeError; },
    };
  } });
  return { probe, calls, targets, preset, bytes };
}

test('archive-only preparation reads/verifies all targets without running a native tool', async () => {
  const { probe, calls, targets, bytes } = fixture();
  const result = await probe.prepare('archives');
  assert.deepEqual(calls, [['create', { tty: 'none', manifestUrl: '/cdn/manifest.json' }], ...targets.map(target => ['read', target.path])]);
  assert.deepEqual(result.files, targets);
  assert.equal(result.version, undefined);
  assert.equal(result.command, undefined);
  assert.equal(result.owner, 'archives');
  assert.ok(result.bootMs >= 0 && result.operationMs >= 0);
  assert(bytes.values().every(data => data[1] === 42), 'Observer changed file contents');
  assert(!Object.values(result).some(value => value instanceof Uint8Array), 'Result retained a file buffer');
  await assert.rejects(probe.prepare('archives'), /already owns/);
  probe.dispose(); probe.dispose();
  assert.equal(calls.filter(call => call[0] === 'dispose').length, 1);
});

test('native preparation adds only a real version query after identical reads and hints', async () => {
  const { probe, calls, targets, preset } = fixture();
  const result = await probe.prepare('clang-info');
  assert.deepEqual(calls.slice(1, -1), targets.map(target => ['read', target.path]));
  assert.deepEqual(calls.at(-1), ['run', 'clang', ['--version'], {
    cwd: '/home/user', stdout: 'capture', stderr: 'capture', preloadBundles: preset.bundlesToPreload,
  }]);
  assert.notEqual(calls.at(-1)[3].preloadBundles, preset.bundlesToPreload);
  assert.match(result.version, /^clang version 23/);
  assert.deepEqual(result.command, { tool: 'clang', argv: ['--version'] });
  probe.dispose();
});

for (const [name, options] of [
  ['changed file identity', { invalidFile: true }], ['nonzero exit', { exitCode: 1 }],
  ['timeout', { timedOut: true }], ['empty version', { stdout: '' }], ['fabricated success', { stdout: 'ok' }],
]) test(`native preparation refuses ${name}`, async () => {
  const { probe, calls } = fixture(options);
  await assert.rejects(probe.prepare('clang-info'));
  if (options.invalidFile) assert(!calls.some(call => call[0] === 'run'));
  probe.dispose();
});

for (const key of ['createError', 'readError', 'runError']) test(`preparation preserves ${key} and owned cleanup`, async () => {
  const cause = new Error(key);
  const { probe, calls } = fixture({ [key]: cause });
  await assert.rejects(probe.prepare('clang-info'), error => error === cause);
  probe.dispose();
  assert.equal(calls.filter(call => call[0] === 'dispose').length, key === 'createError' ? 0 : 1);
});

test('disposal during preparation boot releases the eventual API', async () => {
  let finish;
  const { probe, calls } = fixture({ createWait: new Promise(resolve => { finish = resolve; }) });
  const pending = probe.prepare('archives');
  probe.dispose(); finish();
  await assert.rejects(pending, /disposed during boot/);
  assert.equal(calls.filter(call => call[0] === 'dispose').length, 1);
  assert(!calls.some(call => call[0] === 'read'));
});

test('unknown preparation and disposal errors are not concealed', async () => {
  const cause = new Error('dispose');
  const { probe, calls } = fixture({ disposeError: cause });
  await assert.rejects(probe.prepare('unknown'), /Unknown compiler preparation/);
  assert.deepEqual(calls, []);
  await probe.prepare('archives');
  assert.throws(() => probe.dispose(), error => error === cause);
  probe.dispose();
});

test('preparation workload includes exactly the same six native bundles', () => {
  const { manifest } = manifestFixture();
  const targets = selectCompilerBundleTargets(manifest);
  const requests = ['/cdn/manifest.json', '/cdn/brotli_wasm.wasm', ...targets.map(target => target.url)];
  assert.doesNotThrow(() => assertPreparationRequests(targets, requests));
  assert.doesNotThrow(() => assertPreparationRequests(targets, [...requests, ...requests]));
  assert.throws(() => assertPreparationRequests(targets, requests.slice(0, -1)));
  assert.throws(() => assertPreparationRequests(targets, [...requests, '/cdn/lld.tar.br']));
  assert.throws(() => assertPreparationRequests(targets, [...requests, '/cdn/usr/lib/clang.wasm']));
  assert.throws(() => assertPreparationRequests(targets.slice(1), requests));
});
