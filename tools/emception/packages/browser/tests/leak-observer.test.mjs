import assert from 'node:assert/strict';
import test from 'node:test';

test('browser leak preparation refuses live workers before sending observer commands', async () => {
  const { collectDisposedBrowserGarbage } = await import('../runtime-tests/leak-observer.mjs');
  const calls = [];
  const connection = { send: async method => { calls.push(method); } };
  await assert.rejects(collectDisposedBrowserGarbage({ workers: () => [{}] }, connection, connection), /workers/);
  assert.deepEqual(calls, []);
});

test('disposed-browser observer prepares browser caches and then collects the page heap', async () => {
  const { collectDisposedBrowserGarbage } = await import('../runtime-tests/leak-observer.mjs');
  const calls = [];
  const connection = { send: async (method, params) => { calls.push([method, params]); } };
  await collectDisposedBrowserGarbage({ workers: () => [] }, connection, connection);
  assert.deepEqual(calls, [['Memory.simulatePressureNotification', { level: 'critical' }], ['HeapProfiler.collectGarbage', undefined]]);
});

test('disposed-browser observer cannot hide a newly observed worker', async () => {
  const { collectDisposedBrowserGarbage } = await import('../runtime-tests/leak-observer.mjs');
  let checks = 0;
  const connection = { send: async () => undefined };
  await assert.rejects(collectDisposedBrowserGarbage({ workers: () => checks++ ? [{}] : [] }, connection, connection), /workers/);
});

test('observer protocol failures remain failures without a fallback sample', async () => {
  const { collectDisposedBrowserGarbage } = await import('../runtime-tests/leak-observer.mjs');
  const failure = new Error('unsupported observer protocol');
  const connection = { send: async () => { throw failure; } };
  await assert.rejects(collectDisposedBrowserGarbage({ workers: () => [] }, connection, connection), error => error === failure);
});
