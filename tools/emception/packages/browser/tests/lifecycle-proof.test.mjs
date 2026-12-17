import assert from 'node:assert/strict';
import test from 'node:test';
import { assertCancelledRun, assertNativeCycle, assertUnbootedHost, assertWarmedCycles } from '../runtime-tests/lifecycle-oracle.mjs';

function sample(cycle = 0) {
  return {
    native: { cycle, session: 1, phases: ['compile', 'link', 'run', 'program-start'], starts: 1,
      wasmHash: String(cycle).padStart(64, '0'),
      result: { phase: 'run', exitCode: 0, stdout: `input>\ncycle=${cycle} value=${cycle * 2}\n`,
        stderr: `cycle=${cycle}\n`, durationMs: 1, timedOut: false } },
    resources: { rssBytes: 1024 ** 3, pageHeapBytes: 1024 ** 2,
      documents: 1, nodes: 8, listeners: 3, workers: [1] },
  };
}

const cycles = () => Array.from({ length: 5 }, (_, i) => sample(i + 1));

test('EMC-LIFE-NATIVE-ORACLE: five actual warmed observations satisfy the fixed contract', () => {
  assert.doesNotThrow(() => assertWarmedCycles(sample(), cycles()));
});

for (const [name, mutate] of [
  ['wrong phase', s => { s.native.result.phase = 'compile'; }],
  ['missing native start', s => { s.native.starts = 0; }],
  ['duplicate native start', s => { s.native.starts = 2; }],
  ['wrong phase order', s => { s.native.phases.reverse(); }],
  ['nonzero native exit', s => { s.native.result.exitCode = 7; }],
  ['fabricated timeout success', s => { s.native.result.timedOut = true; }],
  ['empty output', s => { s.native.result.stdout = ''; }],
  ['replayed output', s => { s.native.result.stdout = 'input>\ncycle=0 value=0\n'; }],
  ['wrong output channel', s => { s.native.result.stderr = ''; }],
  ['missing executable identity', s => { s.native.wasmHash = ''; }],
  ['cold replacement session', s => { s.native.session = 2; }],
  ['absent compiler', s => { s.resources.workers = []; }],
  ['duplicate compiler', s => { s.resources.workers = [1, 2]; }],
  ['replaced compiler', s => { s.resources.workers = [2]; }],
  ['growing listeners', s => { s.resources.listeners++; }],
  ['growing DOM', s => { s.resources.nodes++; }],
  ['growing documents', s => { s.resources.documents++; }],
  ['RSS growth beyond 128 MiB', s => { s.resources.rssBytes += 128 * 1024 ** 2 + 1; }],
  ['page heap growth beyond 8 MiB', s => { s.resources.pageHeapBytes += 8 * 1024 ** 2 + 1; }],
  ['missing RSS', s => { delete s.resources.rssBytes; }],
  ['NaN RSS', s => { s.resources.rssBytes = NaN; }],
  ['infinite heap', s => { s.resources.pageHeapBytes = Infinity; }],
  ['zero heap', s => { s.resources.pageHeapBytes = 0; }],
  ['missing listeners', s => { delete s.resources.listeners; }],
  ['negative listeners', s => { s.resources.listeners = -1; }],
]) {
  test(`EMC-LIFE-NATIVE-NEGATIVE: refuses ${name}`, () => {
    const observed = cycles();
    mutate(observed[2]);
    assert.throws(() => assertWarmedCycles(sample(), observed));
  });
}

for (const [name, mutate] of [
  ['missing cycle', s => s.pop()],
  ['extra cycle', s => s.push(sample(6))],
  ['duplicate cycle', s => { s[2] = sample(2); }],
  ['replayed executable', s => { s[2].native.wasmHash = s[1].native.wasmHash; }],
]) {
  test(`EMC-LIFE-NATIVE-NEGATIVE: refuses ${name}`, () => {
    const observed = cycles();
    mutate(observed);
    assert.throws(() => assertWarmedCycles(sample(), observed));
  });
}

test('EMC-LIFE-NATIVE-ORACLE: exact resource boundary is inclusive', () => {
  const observed = cycles();
  observed[4].resources.rssBytes += 128 * 1024 ** 2;
  observed[4].resources.pageHeapBytes += 8 * 1024 ** 2;
  assert.doesNotThrow(() => assertWarmedCycles(sample(), observed));
});

test('EMC-LIFE-NATIVE-ORACLE: baseline is validated, not trusted', () => {
  const baseline = sample();
  baseline.resources.rssBytes = 0;
  assert.throws(() => assertWarmedCycles(baseline, cycles()));
});

test('EMC-LIFE-NATIVE-ORACLE: standalone rerun has its own marker and session', () => {
  const s = sample(6);
  s.native.session = 2;
  assert.doesNotThrow(() => assertNativeCycle(s.native, 6, 2));
  assert.throws(() => assertNativeCycle(s.native, 6, 1));
});

test('EMC-LIFE-NATIVE-ORACLE: cancellation must be an actual disposed-request error', () => {
  assert.doesNotThrow(() => assertCancelledRun({ kind: 'error', error: {
    name: 'CorrelatorDisposedError', message: 'RequestCorrelator disposed before response arrived' } }));
  assert.throws(() => assertCancelledRun({ kind: 'result', result: sample().native.result }));
  assert.throws(() => assertCancelledRun({ kind: 'error', error: { name: 'Error', message: 'Missing assets' } }));
});

function hostControl() {
  const stage = () => ({ ...sample().resources, workers: [] });
  return { unloaded: stage(), automated: stage(), imported: stage(), cdnRequests: 0 };
}

test('EMC-LIFE-NATIVE-HOST: initialized observation infrastructure has no active SDK', () => {
  assert.doesNotThrow(() => assertUnbootedHost(hostControl()));
});

for (const [name, mutate] of [
  ['active SDK in the baseline', h => { h.imported.workers = [1]; }],
  ['compiler/CDN acquisition', h => { h.cdnRequests = 1; }],
  ['absent setup stage', h => { delete h.automated; }],
  ['unavailable host metrics', h => { h.unloaded.rssBytes = 0; }],
]) {
  test(`EMC-LIFE-NATIVE-HOST: rejects ${name}`, () => {
    const control = hostControl();
    mutate(control);
    assert.throws(() => assertUnbootedHost(control));
  });
}
