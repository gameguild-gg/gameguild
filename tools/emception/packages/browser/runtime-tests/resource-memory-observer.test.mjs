import assert from 'node:assert/strict';
import test from 'node:test';
import { observeCanvasMemory } from './resource-memory-observer.ts';

function dependencies(namespace) {
  return { importModule: async () => namespace, createModuleUrl: () => 'memory:owned-runtime', revokeModuleUrl() {} };
}

test('weak observer preserves URL ownership, factory context, result and exact instance', async () => {
  const memory = new WebAssembly.Memory({ initial: 1 });
  new Uint8Array(memory.buffer)[0] = 42;
  const instance = { exports: { memory } };
  const token = {};
  let received;
  let configReceived;
  const namespace = { marker: 23, default(config) {
    assert.equal(this, namespace);
    configReceived = config;
    assert.equal(config.instantiateWasm({ env: {} }, value => { received = value; }), token);
    return token;
  } };
  const original = dependencies(namespace);
  const observer = observeCanvasMemory(original);
  assert.equal(observer.dependencies.createModuleUrl(new Uint8Array()), 'memory:owned-runtime');
  observer.dependencies.revokeModuleUrl('memory:owned-runtime');
  assert.deepEqual(observer.read(), []);
  const wrapped = await observer.dependencies.importModule('memory:owned-runtime');
  const config = { canvas: {}, print() {}, instantiateWasm(imports, receive) {
    assert.equal(this, config);
    assert.deepEqual(imports, { env: {} });
    receive(instance);
    return token;
  } };
  assert.equal(wrapped.default(config), token);
  assert.equal(received, instance);
  assert.equal(configReceived.canvas, config.canvas);
  assert.equal(configReceived.print, config.print);
  assert.equal(wrapped.marker, namespace.marker);
  assert.deepEqual(observer.read(), [{ byteLength: 65536, shared: false }]);
  assert.equal(new Uint8Array(memory.buffer)[0], 42);
});

for (const at of ['factory', 'instantiate', 'receive']) test(`weak observer preserves ${at} errors`, async () => {
  const failure = new Error(at);
  const observer = observeCanvasMemory(dependencies({ default(config) {
    if (at === 'factory') throw failure;
    return config.instantiateWasm({}, () => { if (at === 'receive') throw failure; });
  } }));
  const wrapped = await observer.dependencies.importModule('memory:owned-runtime');
  assert.throws(() => wrapped.default({ instantiateWasm(_imports, receive) {
    if (at === 'instantiate') throw failure;
    receive({ exports: { memory: new WebAssembly.Memory({ initial: 1 }) } });
  } }), error => error === failure);
});

test('weak observer leaves an unsupported namespace for the SDK to reject', async () => {
  for (const namespace of [null, {}, { default: 23 }]) {
    const observer = observeCanvasMemory(dependencies(namespace));
    assert.equal(await observer.dependencies.importModule('memory:invalid-runtime'), namespace);
    assert.deepEqual(observer.read(), []);
  }
});

test('weak observer preserves factory behavior without a custom instantiation hook', async () => {
  const config = { canvas: {} };
  const observer = observeCanvasMemory(dependencies({ default(value) { assert.equal(value, config); return value; } }));
  const wrapped = await observer.dependencies.importModule('memory:no-hook');
  assert.equal(wrapped.default(config), config);
  assert.deepEqual(observer.read(), []);
});
