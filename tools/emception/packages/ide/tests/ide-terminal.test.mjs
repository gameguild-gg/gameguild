import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { createIdeTerminal } from '../dist/components/ide-terminal.js';

const bridgeURL = new URL('../../xterm/dist/bridge.js?ide-terminal-lifecycle', import.meta.url);
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@xterm/xterm' && context.parentURL === bridgeURL.href) {
      return { url: 'data:text/javascript,export class Terminal { constructor(){throw new Error("Expected supplied terminal");} }', shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
let TTYBridge;
try { ({ TTYBridge } = await import(bridgeURL.href)); }
finally { hooks.deregister(); }

function fixture(t) {
  const listeners = new Set();
  const output = [];
  const terminal = {
    writeln: text => output.push(text + '\r\n'),
    write: text => output.push(text),
    clear: () => { output.length = 0; },
    dispose: () => assert.fail('The host owns this terminal'),
    onData(listener) { listeners.add(listener); return { dispose() { listeners.delete(listener); } }; },
  };
  let cleared = 0;
  const bridge = new TTYBridge(terminal);
  const tty = createIdeTerminal(terminal, () => { cleared++; });
  tty.bindInput(bridge);
  t.after(() => tty.dispose());
  return { tty, bridge, terminal, output, listeners, cleared: () => cleared,
    emit: data => { for (const listener of [...listeners]) listener(data); } };
}

for (const [typed, expected] of [
  ['\r', '\n'], ['  \r', '  \n'], ['\t\r', '\t\n'], ['ab\x7fc\r', 'ac\n'], ['Ol\u00e1 \ud83d\ude42\r', 'Ol\u00e1 \ud83d\ude42\n'],
]) {
  test(`EMC-LIFE-IDE-LINE: preserves ${JSON.stringify(typed)}`, async t => {
    const f = fixture(t);
    const bytes = new TextEncoder().encode(expected);
    const actual = await f.tty.withInput(async stdin => {
      const first = stdin();
      f.emit(typed);
      const values = [await first];
      assert.equal(values[0], bytes[0], 'The first submitted byte must be preserved');
      for (let index = 1; index < bytes.length; index++) values.push(await stdin());
      return values;
    });
    assert.deepEqual(actual, [...bytes]);
    assert.equal(f.bridge.isExclusiveStdin, false);
  });
}

test('EMC-LIFE-IDE-QUEUE: old shell and unused program bytes cannot become a new answer', async t => {
  const f = fixture(t);
  f.emit('echo ignored\r');
  for (const value of ['a', 'b']) {
    const read = await f.tty.withInput(async stdin => {
      const first = stdin();
      f.emit(value + '\runused\r');
      return await first;
    });
    assert.equal(read, value.charCodeAt(0));
  }
});

test('EMC-LIFE-IDE-EOF: disposing pending input settles it without polling or consuming another keystroke', async t => {
  const f = fixture(t);
  const normal = f.bridge.readByte();
  const run = f.tty.withInput(async stdin => {
    const pending = stdin();
    f.tty.dispose();
    return await pending;
  });
  assert.equal(await run, -1);
  assert.equal(await normal, -1);
  assert.equal(f.listeners.size, 0);
});

test('EMC-LIFE-IDE-REPLACE: an old finalizer cannot release the replacement input owner', async t => {
  const f = fixture(t);
  let finishOld;
  const waiting = new Promise(resolve => { finishOld = resolve; });
  const old = f.tty.withInput(async stdin => { const byte = await stdin(); await waiting; return byte; });
  const replacement = new TTYBridge(f.terminal);
  f.tty.bindInput(replacement);
  const current = f.tty.withInput(async stdin => {
    const pending = stdin();
    finishOld();
    assert.equal(await old, -1);
    assert.equal(replacement.isExclusiveStdin, true);
    f.emit('n\r');
    return await pending;
  });
  assert.equal(await current, 110);
  assert.equal(replacement.isExclusiveStdin, false);
});

test('EMC-LIFE-IDE-FAILURE: rejection releases input and preserves the original error', async t => {
  const f = fixture(t);
  const failure = new Error('program rejected');
  await assert.rejects(f.tty.withInput(async () => { throw failure; }), error => error === failure);
  assert.equal(f.bridge.isExclusiveStdin, false);
  const run = f.tty.withInput(async stdin => { const pending = stdin(); f.emit('x\r'); return await pending; });
  assert.equal(await run, 120);
});

test('EMC-LIFE-IDE-OWNER: concurrent readers are rejected without disrupting the current owner', async t => {
  const f = fixture(t);
  const current = f.tty.withInput(stdin => stdin());
  await assert.rejects(f.tty.withInput(stdin => stdin()), /already has an owner/);
  assert.equal(f.bridge.isExclusiveStdin, true);
  f.emit('x\r');
  assert.equal(await current, 120);
  f.tty.dispose();
  await assert.rejects(f.tty.withInput(stdin => stdin()), /not bound/);
});

test('EMC-LIFE-IDE-OUTPUT: existing terminal output and clear behavior are unchanged', t => {
  const f = fixture(t);
  f.tty.write('raw');
  f.tty.writeLine('line');
  f.tty.writeError('error');
  assert.deepEqual(f.output, ['raw', 'line\r\n', '\x1b[31merror\x1b[0m\r\n']);
  f.tty.clear();
  assert.deepEqual(f.output, []);
  assert.equal(f.cleared(), 1);
});
