import assert from 'node:assert/strict';
import test from 'node:test';
import { waitForCodingProgramInput } from './coding-program-proof-support.mjs';

function fixture(t, { preparationMs = 50_000, status = 'running', inputMs = 0 } = {}) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const state = { status: 'building', waitingForInput: false, output: { stdout: '' } };
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { program: { getState: () => state } } });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else delete globalThis.window;
  });
  const waits = [];
  return { waits, page: {
    async waitForFunction(predicate, argument, options) {
      waits.push(options.timeout);
      if (waits.length === 1) {
        assert.equal(predicate(argument), false, 'building must not be mistaken for program input');
        if (preparationMs > options.timeout) throw new Error('Preparation expired');
        state.status = status;
        state.waitingForInput = status === 'running';
        state.output.stdout = 'Name? ';
      } else if (inputMs > options.timeout) throw new Error('Input expired');
      assert.equal(predicate(argument), true);
    },
    async evaluate(reader) { return reader(); },
  } };
}

test('program proof waits for bounded preparation before starting the original input deadline', async t => {
  const f = fixture(t);
  await waitForCodingProgramInput(f.page, 'Name? ');
  assert.deepEqual(f.waits, [120_000, 20_000]);
});

test('program proof cannot extend the 120-second infrastructure allowance', async t => {
  const f = fixture(t, { preparationMs: 120_001 });
  await assert.rejects(waitForCodingProgramInput(f.page, 'Name? '), /Preparation expired/);
  assert.deepEqual(f.waits, [120_000]);
});

for (const status of ['failed', 'completed', 'stopped']) {
  test(`program proof refuses ${status} before input rather than reporting readiness`, async t => {
    const f = fixture(t, { status });
    await assert.rejects(waitForCodingProgramInput(f.page, 'Name? '), /running/);
    assert.deepEqual(f.waits, [120_000]);
  });
}

test('program proof preserves the 20-second input deadline', async t => {
  const f = fixture(t, { inputMs: 20_001 });
  await assert.rejects(waitForCodingProgramInput(f.page, 'Name? '), /Input expired/);
  assert.deepEqual(f.waits, [120_000, 20_000]);
});
