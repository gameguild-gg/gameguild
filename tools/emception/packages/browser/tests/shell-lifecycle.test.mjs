import assert from 'node:assert/strict';
import test from 'node:test';
import { MiniShell } from '../dist/shell.js';

function fixture(input) {
  const bytes = [...input];
  const output = [];
  let reads = 0;
  const io = {
    readByte() {
      reads++;
      assert.ok(bytes.length, 'Shell read beyond EOF instead of stopping');
      return bytes.shift();
    },
    writeLine: text => output.push(text), write() {}, writeError: text => output.push(text), clear() {},
  };
  const runner = { run() { assert.fail('Incomplete input must not execute a tool'); } };
  return { shell: new MiniShell(runner, io), output, reads: () => reads };
}

for (const eof of [-1, null]) {
  for (const prefix of [[], [...new TextEncoder().encode('echo NOT_SUBMITTED')], [27], [27, 91]]) {
    test(`EMC-LIFE-SHELL-EOF: ${JSON.stringify(prefix)} then ${eof} stops without executing partial input`, async () => {
      const input = [...prefix, eof];
      const f = fixture(input);
      await assert.doesNotReject(f.shell.start());
      assert.equal(f.reads(), input.length);
      assert.ok(!f.output.includes('NOT_SUBMITTED'));
    });
  }
}

test('EMC-LIFE-SHELL-COMMANDS: complete commands, empty lines and backspace keep their behavior', async () => {
  const f = fixture([...new TextEncoder().encode('echo hellx\bo\r\necho world\rexit\r')]);
  await f.shell.start();
  assert.ok(f.output.includes('hello'));
  assert.ok(f.output.includes('world'));
});

test('EMC-LIFE-SHELL-ASYNC: a pending normal reader can end the shell with EOF', async () => {
  let finish;
  let reads = 0;
  const shell = new MiniShell({ run: () => assert.fail('No command was submitted') }, {
    readByte() {
      reads++;
      if (reads > 1) throw new Error('Read after asynchronous EOF');
      return new Promise(resolve => { finish = resolve; });
    },
    writeLine() {}, write() {}, writeError() {}, clear() {},
  });
  const pending = shell.start();
  finish(-1);
  await assert.doesNotReject(pending);
  assert.equal(reads, 1);
});
