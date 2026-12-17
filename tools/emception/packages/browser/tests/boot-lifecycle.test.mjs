import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@xterm/xterm' && context.parentURL.endsWith('/xterm/dist/bridge.js')) {
      return { url: 'data:text/javascript,export class Terminal { constructor(){throw new Error("Expected supplied terminal");} }', shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith('.py?raw')) return { format: 'module', source: `export default ${JSON.stringify(readFileSync(new URL(url), 'utf8'))}`, shortCircuit: true };
    return nextLoad(url, context);
  },
});
let bootInWorker;
let createEmception;
try {
  ({ bootInWorker } = await import('../dist/boot.js'));
  ({ createEmception } = await import('../dist/createEmception.js'));
} finally { hooks.deregister(); }

function fixture(t, failure) {
  const workers = [];
  const listeners = new Set();
  const hostInput = [];
  const host = data => hostInput.push(data);
  listeners.add(host);
  const terminal = {
    writeln() {}, write() {}, clear() {},
    dispose() { assert.fail('The host owns this terminal'); },
    onData(listener) { listeners.add(listener); return { dispose() { listeners.delete(listener); } }; },
  };
  class TestWorker extends EventTarget {
    messages = [];
    terminated = 0;
    constructor() {
      super();
      if (failure === 'constructor') throw new Error('worker construction failed');
      workers.push(this);
    }
    postMessage(message) {
      assert.equal(this.terminated, 0, 'Input posted to a disposed worker');
      this.messages.push(message);
      if (message.type === 'boot') queueMicrotask(() => this.dispatchEvent(new MessageEvent('message', {
        data: failure === 'boot' ? { type: 'bootError', error: 'boot rejected' } : { type: 'booted' },
      })));
    }
    addEventListener(...args) {
      if (failure === 'subscribe') throw new Error('worker subscription failed');
      super.addEventListener(...args);
    }
    terminate() { this.terminated++; }
  }
  const descriptors = Object.fromEntries(['Worker', 'self'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.defineProperty(globalThis, 'Worker', { configurable: true, value: TestWorker });
  Object.defineProperty(globalThis, 'self', { configurable: true, value: { location: new URL('http://127.0.0.1/') } });
  t.after(() => {
    for (const worker of workers) if (!worker.terminated) worker.terminate();
    for (const [key, descriptor] of Object.entries(descriptors)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  });
  return { workers, terminal, listeners, host, hostInput,
    emit: data => { for (const listener of [...listeners]) listener(data); } };
}

for (const failure of ['constructor', 'subscribe', 'boot']) {
  test(`EMC-LIFE-BOOT-${failure}: failed startup releases only owned input and worker`, async t => {
    const f = fixture(t, failure);
    await assert.rejects(bootInWorker('/cdn/manifest.json', f.terminal), /failed|rejected/);
    assert.deepEqual([...f.listeners], [f.host]);
    for (const worker of f.workers) assert.equal(worker.terminated, 1);
    f.emit('host');
    assert.deepEqual(f.hostInput, ['host']);
  });
}

test('EMC-LIFE-BOOT-FORWARD: shell input is consumed once, not retained in a second queue', async t => {
  const f = fixture(t);
  const { client, tty } = await bootInWorker('/cdn/manifest.json', f.terminal);
  t.after(() => client.terminate());
  f.emit('shell\r');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(f.workers[0].messages.filter(message => message.type === 'stdin').map(message => message.byte), [115, 104, 101, 108, 108, 13]);
  const remaining = tty.readByte();
  assert.ok(remaining instanceof Promise, 'Forwarded shell bytes remained in the bridge');
  client.terminate();
  assert.equal(await remaining, -1);
  assert.deepEqual([...f.listeners], [f.host]);
  assert.equal(f.workers[0].terminated, 1);
  f.emit('after');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(f.workers[0].messages.filter(message => message.type === 'stdin').length, 6);
});

test('EMC-LIFE-BOOT-EXCLUSIVE: program input never enters the shell forwarding queue', async t => {
  const f = fixture(t);
  const { client, tty } = await bootInWorker('/cdn/manifest.json', f.terminal);
  t.after(() => client.terminate());
  tty.enterExclusiveStdin();
  const reading = tty.readByteExclusive();
  f.emit('p');
  assert.equal(await reading, 112);
  tty.exitExclusiveStdin();
  f.emit('s');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(f.workers[0].messages.filter(message => message.type === 'stdin').map(message => message.byte), [115]);
  client.terminate();
  assert.deepEqual([...f.listeners], [f.host]);
});

for (const failure of ['subscribe', 'boot']) {
  test(`EMC-LIFE-BOOT-HEADLESS-${failure}: facade startup failure terminates its worker`, async t => {
    const f = fixture(t, failure);
    await assert.rejects(createEmception({ tty: 'none', manifestUrl: '/cdn/manifest.json' }), /failed|rejected/);
    assert.equal(f.workers.length, 1);
    assert.equal(f.workers[0].terminated, 1);
  });
}
