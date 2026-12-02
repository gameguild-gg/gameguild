import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { createCompilerOwnerProbe } from './compiler-owner-probe.ts';
import { assertCompilerOwnerRequests } from './compiler-owner-oracle.mjs';

const bytes = Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0);
const transfer = () => ({ base64: Buffer.from(bytes).toString('base64'), byteLength: bytes.length,
  sha256: createHash('sha256').update(bytes).digest('hex') });

function fixture({ createError, createWait, writeError, runError, readError, exitCode = 0, timedOut = false, output = bytes, disposeError } = {}) {
  const calls = [];
  const preset = { compileTool: 'clang', linkTool: 'wasm-ld', bundlesToPreload: ['llvm', 'sdl3', 'imgui'],
    compileArgv: paths => ['clang', '-cc1', paths.sourcePath, '-o', paths.objectPath],
    linkArgv: paths => ['wasm-ld', paths.objectPath, '-o', paths.wasmPath] };
  const probe = createCompilerOwnerProbe({ source: 'original source', preset, create: async options => {
    calls.push(['create', options]);
    if (createError) throw createError;
    await createWait;
    return {
      workspace: {
        async writeFile(path, data) { calls.push(['write', path, data]); if (writeError) throw writeError; },
        async readFile(path) { calls.push(['read', path]); if (readError) throw readError; return output; },
      },
      async run(tool, argv, options) {
        calls.push(['run', tool, argv, options]);
        if (runError) throw runError;
        return { exitCode, timedOut, stdout: '', stderr: exitCode ? 'actual failure' : '' };
      },
      dispose() { calls.push(['dispose']); if (disposeError) throw disposeError; },
    };
  } });
  return { probe, calls, preset };
}

test('compiler boot isolates initialization, owns one session and disposes idempotently', async () => {
  const { probe, calls } = fixture();
  const result = await probe.prepare('boot');
  assert.equal(result.owner, 'boot');
  assert.ok(result.bootMs >= 0);
  assert.equal(result.operationMs, 0);
  assert.equal(result.command, undefined);
  assert.equal(result.output, undefined);
  assert.deepEqual(calls, [['create', { tty: 'none', manifestUrl: '/cdn/manifest.json' }]]);
  await assert.rejects(probe.prepare('boot'), /already owns/);
  assert.throws(() => probe.exportObject(), /No frontend object/);
  probe.dispose(); probe.dispose();
  assert.equal(calls.filter(call => call[0] === 'dispose').length, 1);
});

test('frontend preserves public preset arguments/source and exports exact object bytes', async () => {
  const { probe, calls, preset } = fixture();
  const result = await probe.prepare('frontend');
  assert.deepEqual(calls.map(call => call[0]), ['create', 'write', 'run', 'read']);
  assert.deepEqual(calls[1], ['write', '/home/user/main.cpp', 'original source']);
  const invocation = calls[2];
  assert.equal(invocation[1], 'clang');
  assert.deepEqual(invocation[2], ['clang', '-cc1', '/home/user/main.cpp', '-o', '/tmp/resource-probe.o']);
  assert.deepEqual(invocation[3], { cwd: '/home/user', stdout: 'capture', stderr: 'capture', preloadBundles: preset.bundlesToPreload });
  assert.notEqual(invocation[3].preloadBundles, preset.bundlesToPreload);
  assert.deepEqual(probe.exportObject(), transfer());
  assert.deepEqual(result.output, { byteLength: bytes.length, sha256: transfer().sha256 });
  probe.dispose();
  assert.throws(() => probe.exportObject(), /No frontend object/);
});

test('linker consumes the exact object and never compiles a source', async () => {
  const { probe, calls } = fixture();
  const result = await probe.prepare('linker', transfer());
  assert.deepEqual(calls[1], ['write', '/tmp/resource-probe.o', bytes]);
  assert.deepEqual(calls[2].slice(1, 3), ['wasm-ld', ['wasm-ld', '/tmp/resource-probe.o', '-o', '/tmp/resource-probe.wasm']]);
  assert.deepEqual(calls[3], ['read', '/tmp/resource-probe.wasm']);
  assert.equal(result.command.tool, 'wasm-ld');
  assert.throws(() => probe.exportObject(), /No frontend object/);
  probe.dispose();
});

for (const [name, object] of [
  ['absent', undefined], ['wrong hash', { ...transfer(), sha256: '0'.repeat(64) }],
  ['wrong length', { ...transfer(), byteLength: bytes.length + 1 }],
  ['invalid base64', { ...transfer(), base64: '!' }],
]) test(`linker refuses ${name} object before booting a compiler`, async () => {
  const { probe, calls } = fixture();
  await assert.rejects(probe.prepare('linker', object));
  assert.deepEqual(calls, []);
});

for (const key of ['createError', 'writeError', 'runError', 'readError']) test(`compiler owner preserves ${key} and releases the owned session`, async () => {
  const cause = new Error(key);
  const { probe, calls } = fixture({ [key]: cause });
  await assert.rejects(probe.prepare('frontend'), error => error === cause);
  probe.dispose();
  assert.equal(calls.filter(call => call[0] === 'dispose').length, key === 'createError' ? 0 : 1);
});

for (const [name, options] of [
  ['tool error', { exitCode: 1 }], ['timed out', { timedOut: true }],
  ['missing output', { output: null }], ['empty output', { output: new Uint8Array() }],
  ['not WASM', { output: Uint8Array.of(1, 2, 3, 4, 5, 6, 7, 8) }],
]) test(`compiler owner refuses ${name} rather than reporting successful work`, async () => {
  const { probe, calls } = fixture(options);
  await assert.rejects(probe.prepare('frontend'));
  probe.dispose();
  assert.equal(calls.filter(call => call[0] === 'dispose').length, 1);
});

test('owned disposal errors stay visible without retaining a retry root', async () => {
  const cause = new Error('dispose');
  const { probe, calls } = fixture({ disposeError: cause });
  await probe.prepare('boot');
  assert.throws(() => probe.dispose(), error => error === cause);
  probe.dispose();
  assert.equal(calls.filter(call => call[0] === 'dispose').length, 1);
});

test('simultaneous object verification cannot boot two linker owners', async () => {
  const { probe, calls } = fixture();
  const results = await Promise.allSettled([probe.prepare('linker', transfer()), probe.prepare('linker', transfer())]);
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  assert.equal(calls.filter(call => call[0] === 'create').length, 1);
  assert.equal(calls.filter(call => call[0] === 'run').length, 1);
  probe.dispose();
});

test('disposal during boot releases the eventual API instead of orphaning its worker', async () => {
  let finish;
  const createWait = new Promise(resolve => { finish = resolve; });
  const { probe, calls } = fixture({ createWait });
  const pending = probe.prepare('boot');
  probe.dispose();
  finish();
  await assert.rejects(pending, /disposed during boot/);
  assert.equal(calls.filter(call => call[0] === 'dispose').length, 1);
});

test('unknown owner never initializes an environment', async () => {
  const { probe, calls } = fixture();
  await assert.rejects(probe.prepare('unknown'), /Unknown compiler owner/);
  assert.deepEqual(calls, []);
});

test('network isolation distinguishes real frontend/linker work from boot or wrong owners', () => {
  const boot = ['/cdn/manifest.json', '/cdn/brotli_wasm.wasm'];
  assert.doesNotThrow(() => assertCompilerOwnerRequests('boot', boot));
  for (const [owner, file] of [['frontend', 'clang'], ['linker', 'lld']]) {
    const requests = [...boot, `/cdn/usr/lib/${file}.tar.br`];
    assert.doesNotThrow(() => assertCompilerOwnerRequests(owner, requests));
    assert.throws(() => assertCompilerOwnerRequests(owner, boot));
    assert.throws(() => assertCompilerOwnerRequests('boot', requests));
    assert.throws(() => assertCompilerOwnerRequests(owner, [...requests, `/cdn/usr/lib/${file === 'clang' ? 'lld' : 'clang'}.wasm`]));
  }
  assert.throws(() => assertCompilerOwnerRequests('unknown', []));
});
