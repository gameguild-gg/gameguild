import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Load the real compiled bridge with only the browser display dependency replaced.
// The supplied terminal fixture implements the external event boundary; byte queues,
// exclusive routing and subscription disposal execute in the real TTYBridge.
const bridgeUrl = new URL('../../xterm/dist/bridge.js?tty-input-contracts', import.meta.url);
const displayStub = `data:text/javascript,${encodeURIComponent(`
export const instances = [];
export class Terminal {
  listeners = new Set();
  disposals = 0;
  constructor() { instances.push(this); }
  open(container) { this.container = container; }
  onData(listener) { this.listeners.add(listener); return { dispose: () => this.listeners.delete(listener) }; }
  dispose() { this.disposals++; }
}`)}`;
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@xterm/xterm' && context.parentURL === bridgeUrl.href) {
      return { url: displayStub, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
let TTYBridge;
try {
  ({ TTYBridge } = await import(bridgeUrl.href));
} finally {
  hooks.deregister();
}

function terminalFixture() {
  const listeners = new Set();
  const handles = [];
  const output = [];
  const terminal = {
    dispose() { output.push('HOST-DISPOSED'); },
    writeln(value) { output.push(value + '\r\n'); },
    write(value) { output.push(value); },
    clear() { output.length = 0; },
    onData(listener) {
      assert.equal(this, terminal, 'Terminal methods must retain their receiver');
      listeners.add(listener);
      const handle = { dispose() { listeners.delete(listener); } };
      handles.push(handle);
      return handle;
    },
  };
  return {
    terminal,
    handles,
    output,
    listeners,
    emit(data) {
      for (const listener of [...listeners]) listener(data);
    },
  };
}

test('raw input subscriptions preserve data and return the terminal disposable', () => {
  const fixture = terminalFixture();
  const tty = new TTYBridge(fixture.terminal);
  const received = [];
  const subscription = tty.onData((data) => received.push(data));
  assert.equal(subscription, fixture.handles.at(-1));
  fixture.emit('a\r');
  assert.deepEqual(received, ['a\r']);
  assert.equal(tty.readByte(), 97);
  assert.equal(tty.readByte(), 13);
  subscription.dispose();
  fixture.emit('b');
  assert.deepEqual(received, ['a\r']);
  assert.equal(tty.readByte(), 98, 'Disposing the observer must retain bridge routing');
});

test('normal and exclusive byte routing precedes raw input observers', () => {
  const fixture = terminalFixture();
  const tty = new TTYBridge(fixture.terminal);
  const received = [];
  tty.onData((data) => {
    const exclusive = tty.isExclusiveStdin;
    const byte = exclusive ? tty.readByteExclusive() : tty.readByte();
    received.push({ data, exclusive, byte });
  });
  fixture.emit('a');
  tty.enterExclusiveStdin();
  fixture.emit('b');
  tty.exitExclusiveStdin();
  fixture.emit('c');
  assert.deepEqual(received, [
    { data: 'a', exclusive: false, byte: 97 },
    { data: 'b', exclusive: true, byte: 98 },
    { data: 'c', exclusive: false, byte: 99 },
  ]);
});

test('exclusive input does not resolve a pending normal reader', async () => {
  const fixture = terminalFixture();
  const tty = new TTYBridge(fixture.terminal);
  let normalResolved = false;
  const normal = tty.readByte();
  assert.ok(normal instanceof Promise);
  normal.then(() => { normalResolved = true; });
  tty.enterExclusiveStdin();
  const exclusive = tty.readByteExclusive();
  const observedModes = [];
  tty.onData(() => observedModes.push(tty.isExclusiveStdin));
  fixture.emit('x');
  assert.equal(await exclusive, 120);
  await Promise.resolve();
  assert.equal(normalResolved, false);
  tty.exitExclusiveStdin();
  fixture.emit('y');
  assert.equal(await normal, 121);
  assert.deepEqual(observedModes, [true, false]);
});

test('EMC-LIFE-TTY-DISPOSE: settles both queues and preserves host listeners and terminal', async () => {
  const fixture = terminalFixture();
  const host = [];
  fixture.terminal.onData(data => host.push(data));
  const tty = new TTYBridge(fixture.terminal);
  const normal = tty.readByte();
  tty.enterExclusiveStdin();
  const exclusive = tty.readByteExclusive();
  tty.dispose();
  tty.dispose();
  assert.equal(await normal, -1);
  assert.equal(await exclusive, -1);
  fixture.emit('host');
  assert.deepEqual(host, ['host']);
  assert.equal(fixture.listeners.size, 1);
  assert.equal(tty.readByte(), -1);
  assert.equal(tty.readByteExclusive(), -1);
  assert.deepEqual(fixture.output, [], 'A supplied terminal must not be disposed');
});

test('EMC-LIFE-TTY-REENTER: repeated entry cannot orphan the current reader', async () => {
  const fixture = terminalFixture();
  const tty = new TTYBridge(fixture.terminal);
  tty.enterExclusiveStdin();
  let received;
  const first = tty.readByteExclusive().then(byte => { received = byte; });
  tty.enterExclusiveStdin();
  fixture.emit('x');
  await Promise.resolve();
  assert.equal(received, 120);
  await first;
  tty.exitExclusiveStdin();
});

test('EMC-LIFE-TTY-EXIT: inactive readers return EOF instead of surviving into the next run', async () => {
  const fixture = terminalFixture();
  const tty = new TTYBridge(fixture.terminal);
  assert.equal(tty.readByteExclusive(), -1);
  tty.enterExclusiveStdin();
  const first = tty.readByteExclusive();
  fixture.emit('ab');
  assert.equal(await first, 97);
  tty.exitExclusiveStdin();
  tty.enterExclusiveStdin();
  const next = tty.readByteExclusive();
  fixture.emit('c');
  assert.equal(await next, 99, 'Prior program bytes must not enter the next program');
  tty.exitExclusiveStdin();
});

test('EMC-LIFE-TTY-OBSERVERS: bridge subscriptions end with the bridge, direct host subscriptions do not', () => {
  const fixture = terminalFixture();
  const tty = new TTYBridge(fixture.terminal);
  const direct = fixture.terminal.onData(() => {});
  const observer = tty.onData(() => {});
  assert.equal(observer, fixture.handles.at(-1), 'Public disposable identity must remain unchanged');
  tty.dispose();
  assert.equal(fixture.listeners.size, 1);
  direct.dispose();
  assert.equal(fixture.listeners.size, 0);
});

test('EMC-LIFE-TTY-OWNED: disposing a container-mounted bridge disposes its terminal exactly once', async () => {
  const { instances } = await import(displayStub);
  const container = {};
  const tty = new TTYBridge(container);
  const terminal = instances.at(-1);
  assert.equal(terminal.container, container);
  assert.equal(terminal.listeners.size, 1);
  tty.dispose();
  tty.dispose();
  assert.equal(terminal.disposals, 1);
  assert.equal(terminal.listeners.size, 0);
  tty.enterExclusiveStdin();
  assert.equal(tty.readByteExclusive(), -1);
});
