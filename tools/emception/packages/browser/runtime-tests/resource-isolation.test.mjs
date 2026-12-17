import assert from 'node:assert/strict';
import test from 'node:test';
import { RESOURCE_ISOLATION_LIMITS as limits } from './resource-isolation-contract.ts';
import { assertIsolationPlateau, readWasmMemories } from './resource-isolation-oracle.mjs';

const samples = () => Array.from({ length: limits.cycles }, (_, cycle) => ({
  cycle, rssBytes: 512 * 1024 ** 2, workers: 0, listeners: 15, cleanupMs: 40,
}));

test('isolation uses the original first-cycle baseline and inclusive RSS bound', () => {
  const values = samples();
  values[2].rssBytes += limits.rssGrowthBytes;
  assert.doesNotThrow(() => assertIsolationPlateau(values));
  values[2].rssBytes++;
  assert.throws(() => assertIsolationPlateau(values), /RSS/);
});

for (const [name, change] of [
  ['incomplete cycles', values => values.pop()],
  ['reordered cycles', values => { values[0].cycle = 1; }],
  ['live worker', values => { values[3].workers = 1; }],
  ['late disposal', values => { values[2].cleanupMs = limits.cleanupMs + 1; }],
  ['listener retained', values => { values[4].listeners++; }],
  ['missing RSS', values => { values[1].rssBytes = NaN; }],
  ['zero RSS', values => { values[1].rssBytes = 0; }],
  ['invalid listeners', values => { values[2].listeners = -1; }],
  ['invalid cleanup clock', values => { values[2].cleanupMs = NaN; }],
]) test(`isolation rejects ${name}`, () => {
  const values = samples();
  change(values);
  assert.throws(() => assertIsolationPlateau(values));
});

function connection({ failure, missingPrototype, missingObjects, value = [{ byteLength: 268435456, shared: false }], exception } = {}) {
  const calls = [];
  return { calls, async send(method, parameters) {
    calls.push({ method, parameters });
    if (method === failure) throw new Error(`Rejected ${method}`);
    if (method === 'Runtime.evaluate') return { result: { objectId: missingPrototype ? undefined : 'prototype:1' } };
    if (method === 'Runtime.queryObjects') return { objects: { objectId: missingObjects ? undefined : 'objects:1' } };
    if (method === 'Runtime.callFunctionOn') return { result: { value }, exceptionDetails: exception };
    if (method === 'Runtime.releaseObjectGroup') return {};
    throw new Error(`Unexpected diagnostic command: ${method}`);
  } };
}

test('WASM query observes only lengths/sharing and always releases remote roots', async () => {
  const cdp = connection();
  assert.deepEqual(await readWasmMemories(cdp), [{ byteLength: 268435456, shared: false }]);
  assert.deepEqual(cdp.calls.map(call => call.method), ['Runtime.evaluate', 'Runtime.queryObjects',
    'Runtime.callFunctionOn', 'Runtime.releaseObjectGroup']);
  assert.equal(cdp.calls[0].parameters.expression, 'WebAssembly.Memory.prototype');
  const group = cdp.calls[0].parameters.objectGroup;
  assert.equal(cdp.calls[1].parameters.objectGroup, group);
  assert.equal(cdp.calls.at(-1).parameters.objectGroup, group);
  assert.equal(cdp.calls[2].parameters.returnByValue, true);
  assert.doesNotMatch(cdp.calls[2].parameters.functionDeclaration, /new |\.set\(|\.grow\(|terminate|delete /);
});

for (const method of ['Runtime.evaluate', 'Runtime.queryObjects', 'Runtime.callFunctionOn', 'Runtime.releaseObjectGroup']) {
  test(`WASM diagnostic preserves ${method} failure without leaking its group`, async () => {
    const cdp = connection({ failure: method });
    await assert.rejects(readWasmMemories(cdp), /Rejected/);
    assert.equal(cdp.calls.at(-1).method, 'Runtime.releaseObjectGroup');
  });
}

for (const [name, options] of [
  ['absent prototype', { missingPrototype: true }],
  ['absent query result', { missingObjects: true }],
  ['page exception', { exception: { text: 'Denied' } }],
  ['missing values', { value: null }],
  ['noninteger byte length', { value: [{ byteLength: 1.5, shared: false }] }],
  ['negative byte length', { value: [{ byteLength: -1, shared: false }] }],
  ['absent sharing flag', { value: [{ byteLength: 1 }] }],
]) test(`WASM query refuses ${name} instead of returning empty/zero evidence`, async () => {
  const cdp = connection(options);
  await assert.rejects(readWasmMemories(cdp));
  assert.equal(cdp.calls.at(-1).method, 'Runtime.releaseObjectGroup');
});
