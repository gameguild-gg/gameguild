import assert from 'node:assert/strict';
import test from 'node:test';
import { startResidentTrace } from './rss-trace.mjs';

function fixture(completion = { stream: 'trace:1', dataLossOccurred: false }) {
  const calls = [];
  const listeners = new Set();
  return { calls, listeners,
    async send(method, params) {
      calls.push({ method, params });
      if (method === 'Tracing.end') for (const listener of listeners) listener(completion);
      return {};
    },
    on(_event, listener) { listeners.add(listener); },
    off(_event, listener) { listeners.delete(listener); },
  };
}

test('trace selects declared diagnostic categories without mutating a runtime', async () => {
  const connection = fixture();
  const trace = await startResidentTrace(connection);
  assert.deepEqual(trace.categories, ['v8', 'v8.wasm', 'disabled-by-default-v8.compile', 'blink.worker', 'disabled-by-default-worker.scheduler']);
  assert.deepEqual(connection.calls[0], { method: 'Tracing.start', params: { transferMode: 'ReturnAsStream',
    traceConfig: { recordMode: 'recordUntilFull', traceBufferSizeInKb: 32768, includedCategories: trace.categories } } });
  const first = trace.stop();
  assert.equal(trace.stop(), first);
  assert.deepEqual(await first, { stream: 'trace:1' });
  assert.equal(connection.listeners.size, 0);
  assert.deepEqual(connection.calls.map(call => call.method), ['Tracing.start', 'Tracing.end']);
});

for (const completion of [{ stream: 'trace:1', dataLossOccurred: true }, {}]) {
  test(`incomplete trace never becomes complete evidence: ${JSON.stringify(completion)}`, async () => {
    const connection = fixture(completion);
    const trace = await startResidentTrace(connection);
    await assert.rejects(trace.stop(), /trace/i);
    assert.equal(connection.listeners.size, 0);
  });
}

test('unsupported tracing refuses without fallback or runtime changes', async () => {
  const connection = fixture();
  connection.send = async method => {
    assert.equal(method, 'Tracing.start');
    throw new Error('tracing unsupported');
  };
  await assert.rejects(startResidentTrace(connection), /unsupported/i);
});

test('trace stop failure remains visible and releases its observer', async () => {
  const connection = fixture();
  const send = connection.send.bind(connection);
  const failure = new Error('trace transport failed');
  connection.send = async (method, params) => {
    if (method === 'Tracing.end') throw failure;
    return send(method, params);
  };
  const trace = await startResidentTrace(connection);
  await assert.rejects(trace.stop(), error => error === failure);
  assert.equal(connection.listeners.size, 0);
});

test('trace completion timeout is bounded and removes its observer', async context => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const connection = fixture();
  connection.send = async () => ({});
  const trace = await startResidentTrace(connection);
  const stopped = trace.stop();
  const rejected = assert.rejects(stopped, /10 seconds/);
  context.mock.timers.tick(10_001);
  await rejected;
  assert.equal(connection.listeners.size, 0);
});
