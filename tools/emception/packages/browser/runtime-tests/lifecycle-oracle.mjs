import assert from 'node:assert/strict';
import { LIFECYCLE_LIMITS } from './lifecycle-contracts.ts';

/** @param {import('./lifecycle-contracts.ts').NativeCycleObservation} observed */
export function assertNativeCycle(observed, cycle = observed.cycle, session = 1) {
  assert.equal(observed.cycle, cycle);
  assert.equal(observed.session, session);
  assert.deepEqual(observed.phases, ['compile', 'link', 'run', 'program-start']);
  assert.equal(observed.starts, 1);
  assert.match(observed.wasmHash, /^[a-f0-9]{64}$/);
  assert.equal(observed.result.phase, 'run');
  assert.equal(observed.result.exitCode, 0);
  assert.equal(observed.result.timedOut, false);
  assert.equal(observed.result.stdout, `input>\ncycle=${cycle} value=${cycle * 2}\n`);
  assert.equal(observed.result.stderr, `cycle=${cycle}\n`);
  assert.ok(Number.isFinite(observed.result.durationMs) && observed.result.durationMs >= 0);
}

/** @param {import('./lifecycle-contracts.ts').LifecycleResources} value */
function assertResources(value, expectedWorkers = 1) {
  for (const key of /** @type {const} */ (['rssBytes', 'pageHeapBytes', 'documents', 'nodes'])) {
    assert.ok(Number.isSafeInteger(value[key]) && value[key] > 0, `Missing or invalid ${key}`);
  }
  assert.ok(Number.isSafeInteger(value.listeners) && value.listeners >= 0, 'Missing or invalid listeners');
  assert.equal(value.workers.length, expectedWorkers);
  for (const worker of value.workers) assert.ok(Number.isSafeInteger(worker) && worker > 0);
}

/** @param {import('./lifecycle-contracts.ts').NativeHostControl} control */
export function assertUnbootedHost(control) {
  for (const stage of [control.unloaded, control.automated, control.imported]) assertResources(stage, 0);
  assert.equal(control.cdnRequests, 0, 'Host-only baseline fetched compiler assets');
}

/**
 * @param {import('./lifecycle-contracts.ts').NativeCycleSample} baseline
 * @param {import('./lifecycle-contracts.ts').NativeCycleSample[]} samples
 */
export function assertWarmedCycles(baseline, samples) {
  assertNativeCycle(baseline.native, 0);
  assertResources(baseline.resources);
  assert.equal(samples.length, LIFECYCLE_LIMITS.cycles, 'All five full native cycles must execute');
  const identities = new Set([baseline.native.wasmHash]);
  for (const [index, sample] of samples.entries()) {
    assertNativeCycle(sample.native, index + 1);
    assertResources(sample.resources);
    assert.deepEqual(sample.resources.workers, baseline.resources.workers, 'A warm cycle replaced its worker');
    assert.ok(!identities.has(sample.native.wasmHash), 'A cycle replayed the previous executable');
    identities.add(sample.native.wasmHash);
    assert.ok(sample.resources.rssBytes - baseline.resources.rssBytes <= LIFECYCLE_LIMITS.rssGrowthBytes, 'Warmed browser RSS did not plateau');
    assert.ok(sample.resources.pageHeapBytes - baseline.resources.pageHeapBytes <= LIFECYCLE_LIMITS.pageHeapGrowthBytes, 'Warmed page heap did not plateau');
    assert.ok(sample.resources.documents <= baseline.resources.documents, 'Document count grew');
    assert.ok(sample.resources.nodes <= baseline.resources.nodes, 'DOM count grew');
    assert.ok(sample.resources.listeners <= baseline.resources.listeners, 'Listener count grew');
  }
}

/** @param {import('./lifecycle-contracts.ts').NativeRunOutcome} observed */
export function assertCancelledRun(observed) {
  assert.equal(observed.kind, 'error', 'Cancelled execution fabricated a result');
  if (observed.kind !== 'error') throw new Error('Cancelled execution returned a result');
  assert.equal(observed.error.name, 'CorrelatorDisposedError');
  assert.equal(observed.error.message, 'RequestCorrelator disposed before response arrived');
}
