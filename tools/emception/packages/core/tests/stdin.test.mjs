import assert from 'node:assert/strict';
import test from 'node:test';
import { MessageChannel } from 'node:worker_threads';
import { CrossOriginIsolationError, EmceptionError, messagePortTransport, WorkerOrchestrator } from '../dist/index.js';

function fixture(t) {
  const channel = new MessageChannel();
  const runtime = new WorkerOrchestrator(messagePortTransport(channel.port1));
  t.after(async () => { await runtime.dispose(); channel.port2.close(); });
  return { runtime,
    sent: () => new Promise(resolve => channel.port2.once('message', resolve)),
    receive: message => channel.port2.postMessage(message) };
}

test('EMC-STDIN-WIRE-BYTES: finite input is copied without detaching caller data', async t => {
  const f = fixture(t);
  const bytes = Uint8Array.from([0, 10, 13, 128, 255]);
  const pending = f.runtime.run('wasi-run', ['program.wasm'], { stdinBytes: bytes });
  void pending.catch(() => {});
  bytes.fill(7);
  const request = await f.sent();
  assert.deepEqual(request.options.stdinBytes, Uint8Array.from([0, 10, 13, 128, 255]));
  assert.equal(request.options.wantStdin, false);
  assert.equal(bytes.byteLength, 5);
  f.receive({ type: 'runResult', id: request.id, exitCode: 0, stdout: '', stderr: '' });
  await pending;
});

for (const name of ['CrossOriginIsolationError', 'EmceptionError']) {
  test(`EMC-STDIN-WIRE-ERROR: ${name} rejects the correlated run, not a program exit`, async t => {
    const f = fixture(t);
    const pending = f.runtime.run('wasi-run', ['program.wasm']);
    const observed = pending.then(value => ({ value }), error => ({ error }));
    const request = await f.sent();
    f.receive({ type: 'runError', id: request.id, error: 'Requested input unavailable', name });
    const outcome = await Promise.race([observed, new Promise(resolve => setTimeout(() => resolve(null), 200))]);
    assert.ok(outcome, 'runError was ignored instead of settling the pending run');
    assert.ok(outcome.error instanceof (name === 'CrossOriginIsolationError' ? CrossOriginIsolationError : EmceptionError));
    assert.equal(outcome.error.message, 'Requested input unavailable');
    const next = f.runtime.run('wasi-run', ['next.wasm']);
    const nextRequest = await f.sent();
    f.receive({ type: 'runResult', id: nextRequest.id, exitCode: 0, stdout: 'next', stderr: '' });
    assert.equal((await next).stdout, 'next');
  });
}

test('EMC-STDIN-WIRE-CONFLICT: a run cannot request finite and interactive input together', async t => {
  const f = fixture(t);
  await assert.rejects(f.runtime.run('wasi-run', [], { stdinBytes: new Uint8Array(), wantStdin: true }), TypeError);
});
