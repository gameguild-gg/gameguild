import assert from 'node:assert/strict';
import test from 'node:test';
import { MessageChannel } from 'node:worker_threads';
import { CrossOriginIsolationError, HeadlessIOProvider, ToolchainPreset } from 'emception';
import { wrapWorkerClient } from '../dist/createEmception.js';
import { WorkerClient } from '../dist/worker-client.js';

function withoutSharedMemory(t) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'SharedArrayBuffer');
  Object.defineProperty(globalThis, 'SharedArrayBuffer', { configurable: true, value: undefined });
  t.after(() => Object.defineProperty(globalThis, 'SharedArrayBuffer', descriptor));
}

function fixture(t) {
  const channel = new MessageChannel();
  const target = new EventTarget();
  channel.port1.on('message', data => target.dispatchEvent(new MessageEvent('message', { data })));
  const client = new WorkerClient({
    postMessage: (data, transfer) => channel.port1.postMessage(data, transfer),
    addEventListener: (...args) => target.addEventListener(...args),
    removeEventListener: (...args) => target.removeEventListener(...args),
    terminate: () => channel.port1.close(),
  }, new HeadlessIOProvider());
  t.after(() => { client.terminate(); channel.port2.close(); });
  return { client,
    sent: () => new Promise(resolve => channel.port2.once('message', resolve)),
    receive: message => channel.port2.postMessage(message) };
}

for (const input of ['', '4', 'one\r\ntwo', 'Ol\u00e1 \ud83d\ude42', 'none', new Uint8Array(), Uint8Array.from([0, 255, 13, 10])]) {
  test(`EMC-STDIN-FACADE: preserves finite input ${JSON.stringify(input)}`, async () => {
    let options;
    const api = wrapWorkerClient({ run: async (_tool, _argv, current) => {
      options = current;
      return { exitCode: 0, stdout: '', stderr: '' };
    } });
    await api.run('wasi-run', ['program.wasm'], { stdin: input });
    assert.deepEqual(options.stdinBytes, typeof input === 'string'
      ? new TextEncoder().encode(input === 'none' ? '' : input) : input);
    assert.equal(options.stdin, undefined, 'finite input must not allocate an interactive channel');
  });
}

for (const mode of ['source', 'files']) {
  test(`EMC-STDIN-PIPELINE: ${mode} preserves finite bytes in the program only`, async () => {
    const runs = [];
    const api = wrapWorkerClient({
      writeFile: async () => {}, deleteFile: async () => {},
      run: async (tool, _argv, options) => {
        runs.push({ tool, options });
        return { exitCode: 0, stdout: '', stderr: '' };
      },
    });
    const input = Uint8Array.from([52, 0, 13]);
    await api.compileAndRun(mode === 'source' ? 'int main(){}' : undefined, {
      stdin: input,
      ...(mode === 'files' ? { build: { toolchain: ToolchainPreset.CPP, sources: ['/home/user/one.cpp'] } } : {}),
    });
    assert.deepEqual(runs.map(run => run.tool), ['clang', 'wasm-ld', 'wasi-run']);
    for (const run of runs.slice(0, 2)) assert.equal(run.options.stdinBytes, undefined);
    assert.deepEqual(runs.at(-1).options.stdinBytes, input);
    assert.equal(runs.at(-1).options.stdin, undefined);
  });
}

test('EMC-STDIN-NO-SAB-BATCH: finite bytes travel without shared memory', async t => {
  const f = fixture(t);
  withoutSharedMemory(t);
  const input = Uint8Array.from([52, 0, 255]);
  const pending = f.client.run('wasi-run', ['program.wasm'], { stdinBytes: input });
  void pending.catch(() => {});
  const request = await f.sent();
  assert.deepEqual(request.options.stdinBytes, input);
  assert.equal(request.options.wantStdin, false);
  f.receive({ type: 'runResult', id: request.id, exitCode: 0, stdout: 'ok', stderr: '' });
  assert.equal((await pending).stdout, 'ok');
});

test('EMC-STDIN-NO-SAB-INTERACTIVE: unavailable input rejects before execution', async t => {
  const f = fixture(t);
  withoutSharedMemory(t);
  const pending = f.client.run('wasi-run', ['program.wasm'], { stdin: () => null });
  const observed = pending.then(value => ({ value }), error => ({ error }));
  const outcome = await Promise.race([observed, new Promise(resolve => setTimeout(() => resolve(null), 200))]);
  assert.ok(outcome, 'interactive request did not reject unavailable shared memory');
  assert.ok(outcome.error instanceof CrossOriginIsolationError);
});

test('EMC-STDIN-INTERACTIVE: existing byte callback still feeds the shared channel', async t => {
  const f = fixture(t);
  const input = [65, 10, null];
  const pending = f.client.run('wasi-run', ['program.wasm'], { stdin: () => input.shift() });
  const request = await f.sent();
  assert.equal(request.options.wantStdin, true);
  assert.equal(request.options.stdinBytes, undefined);
  const control = new SharedArrayBuffer(12);
  const data = new SharedArrayBuffer(16);
  f.receive({ type: 'stdinRequest', id: request.id, controlBuffer: control, dataBuffer: data });
  const view = new Int32Array(control);
  const deadline = Date.now() + 1000;
  while (Atomics.load(view, 2) !== 1 && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(Atomics.load(view, 2), 1);
  assert.equal(Atomics.load(view, 1), 2);
  assert.deepEqual([...new Uint8Array(data).slice(0, 2)], [65, 10]);
  f.receive({ type: 'runResult', id: request.id, exitCode: 0, stdout: 'ok', stderr: '' });
  await pending;
});

test('EMC-STDIN-DISPOSE: pending interactive execution cannot succeed after disposal', async t => {
  const f = fixture(t);
  const pending = f.client.run('wasi-run', ['program.wasm'], { stdin: () => new Promise(() => {}) });
  const rejected = assert.rejects(pending);
  const request = await f.sent();
  f.client.terminate();
  await rejected;
  f.receive({ type: 'runResult', id: request.id, exitCode: 0, stdout: 'late', stderr: '' });
});

test('EMC-STDIN-UNSUPPORTED: browser streams are refused, not silently discarded', async () => {
  let runs = 0;
  const api = wrapWorkerClient({ run: async () => { runs++; return { exitCode: 0, stdout: '', stderr: '' }; } });
  await assert.rejects(api.run('wasi-run', ['program.wasm'], { stdin: new ReadableStream() }), /stdin/i);
  assert.equal(runs, 0);
});

test('EMC-STDIN-READER-ERROR: an invalid chunk callback rejects and closes its channel', async t => {
  const f = fixture(t);
  const pending = f.client.run('wasi-run', ['program.wasm'], { stdin: () => 'not a byte' });
  const observed = pending.then(value => ({ value }), error => ({ error }));
  const request = await f.sent();
  const control = new SharedArrayBuffer(12);
  f.receive({ type: 'stdinRequest', id: request.id, controlBuffer: control, dataBuffer: new SharedArrayBuffer(64) });
  const outcome = await Promise.race([observed, new Promise(resolve => setTimeout(() => resolve(null), 200))]);
  assert.ok(outcome, 'invalid reader data was silently coerced to a byte');
  assert.ok(outcome.error instanceof TypeError);
  assert.equal(Atomics.load(new Int32Array(control), 2), 1);
});
