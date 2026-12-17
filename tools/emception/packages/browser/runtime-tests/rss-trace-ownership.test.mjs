import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeNativeTraceOwnership } from './rss-trace-ownership.ts';

const thread = (tid, name, pid = 1) => ({ name: 'thread_name', ph: 'M', pid, tid, args: { name } });
const event = (name, tid, ts, args = {}, pid = 1) => ({ name, ph: name === 'WorkerScheduler:deleted' ? 'I' : 'X',
  cat: 'v8.wasm', pid, tid, ts, dur: 1, args });
function fixture() {
  return { traceEvents: [thread(1, 'CrRendererMain'), thread(2, 'DedicatedWorker thread'), thread(9, 'ThreadPoolForegroundWorker'),
    event('wasm.StartStreamingCompilation', 2, 20, { id: 7 }),
    event('wasm.AsyncCompile', 1, 30, { id: 3 }),
    event('wasm.ExecuteCompilationUnits', 9, 40),
    event('wasm.CompilationChunkFinished', 9, 80, { id: 7 }),
    event('WorkerScheduler:deleted', 2, 100),
    event('wasm.CompilationChunkFinished', 9, 120, { id: 3 })] };
}

test('late page-origin notification is not misattributed to a closed worker or native pool', () => {
  const trace = fixture();
  const before = structuredClone(trace);
  const result = analyzeNativeTraceOwnership(trace);
  assert.deepEqual(result.workers, [{ processId: 1, threadId: 2, atUs: 100 }]);
  assert.deepEqual(result.compilations, [
    { processId: 1, compilationId: 3, threadId: 1, initiator: 'renderer-main', startedAtUs: 30,
      notifications: 1, lastNotificationAtUs: 120, notificationsAfterOriginDeletion: 0 },
    { processId: 1, compilationId: 7, threadId: 2, initiator: 'dedicated-worker', startedAtUs: 20,
      workerDeletedAtUs: 100, notifications: 1, lastNotificationAtUs: 80, notificationsAfterOriginDeletion: 0 },
  ]);
  assert.deepEqual(result.notificationsAfterLastWorkerDeletion, [
    { processId: 1, compilationId: 3, threadId: 9, initiator: 'renderer-main', atUs: 120, afterLastWorkerDeletionUs: 20 },
  ]);
  assert.equal(result.eventCount, trace.traceEvents.length);
  assert.equal(result.unownedNativeScopes, 1);
  assert.equal(result.unownedScopesOverlappingOrAfterLastWorkerDeletion, 0);
  assert(!('rssBytes' in result) && !('passed' in result), 'Attribution invented resource acceptance');
  assert.deepEqual(trace, before);
  assert.deepEqual(analyzeNativeTraceOwnership({ traceEvents: trace.traceEvents.toReversed() }), result);
});

test('actual worker-origin late notification is counted without claiming a byte owner', () => {
  const trace = fixture();
  trace.traceEvents.push(event('wasm.CompilationChunkFinished', 9, 130, { id: 7 }));
  const result = analyzeNativeTraceOwnership(trace);
  assert.equal(result.compilations.find(origin => origin.compilationId === 7).notificationsAfterOriginDeletion, 1);
  assert.equal(result.notificationsAfterLastWorkerDeletion[1].initiator, 'dedicated-worker');
});

test('later module creation cannot steal the cached earlier module notification', () => {
  const trace = fixture();
  trace.traceEvents.push(event('wasm.AsyncCompile', 2, 90, { id: 8 }));
  const result = analyzeNativeTraceOwnership(trace);
  assert.equal(result.compilations.find(origin => origin.compilationId === 8).notifications, 0);
  assert.equal(result.notificationsAfterLastWorkerDeletion[0].compilationId, 3);
});

test('the same compilation ID in different processes does not merge origins or deletion clocks', () => {
  const trace = fixture();
  const other = fixture().traceEvents.map(entry => ({ ...entry, pid: 2,
    ...(entry.name === 'WorkerScheduler:deleted' ? { ts: 200 } : {}) }));
  trace.traceEvents.push(...other);
  const result = analyzeNativeTraceOwnership(trace);
  assert.equal(result.workers.length, 2);
  assert.equal(result.compilations.length, 4);
  assert.equal(result.notificationsAfterLastWorkerDeletion.length, 1);
  assert.equal(result.notificationsAfterLastWorkerDeletion[0].processId, 1);
});

test('unidentified native scopes stay unowned, including a scope spanning deletion', () => {
  const trace = fixture();
  trace.traceEvents.push({ ...event('wasm.TopTierCompilation', 9, 95), dur: 10 });
  trace.traceEvents.push(event('wasm.BaselineCompilation', 9, 125));
  const result = analyzeNativeTraceOwnership(trace);
  assert.equal(result.unownedNativeScopes, 3);
  assert.equal(result.unownedScopesOverlappingOrAfterLastWorkerDeletion, 2);
  assert.equal(result.compilations.find(origin => origin.compilationId === 7).notificationsAfterOriginDeletion, 0);
});

test('other named contexts are explicit and do not become renderer or worker origins', () => {
  const trace = fixture();
  trace.traceEvents.push(thread(4, 'OtherContext'), event('wasm.SyncCompile', 4, 40, { id: 9 }));
  assert.equal(analyzeNativeTraceOwnership(trace).compilations.find(origin => origin.compilationId === 9).initiator, 'other');
});

test('trace system metadata may use zero identities without allowing zero live process IDs', () => {
  const trace = fixture();
  trace.traceEvents.unshift(thread(0, 'swapper', 0));
  const result = analyzeNativeTraceOwnership(trace);
  assert.equal(result.workers.length, 1);
  assert.equal(result.compilations.length, 2);
  trace.traceEvents.push(event('wasm.AsyncCompile', 0, 20, { id: 8 }, 0));
  assert.throws(() => analyzeNativeTraceOwnership(trace));
});

test('compilation ID zero is a valid identity, not a missing event', () => {
  const trace = fixture();
  trace.traceEvents[3].args.id = 0;
  trace.traceEvents[6].args.id = 0;
  assert.equal(analyzeNativeTraceOwnership(trace).compilations[0].compilationId, 0);
});

for (const [name, change] of [
  ['missing creator', t => { t.traceEvents.splice(3, 1); }],
  ['duplicate compilation ID', t => { t.traceEvents.push(event('wasm.AsyncCompile', 1, 40, { id: 7 })); }],
  ['missing initiating metadata', t => { t.traceEvents.splice(1, 1); }],
  ['conflicting thread metadata', t => { t.traceEvents.push(thread(2, 'CrRendererMain')); }],
  ['missing worker deletion', t => { t.traceEvents.splice(7, 1); }],
  ['ambiguous reused worker lifetime', t => { t.traceEvents.push(event('WorkerScheduler:deleted', 2, 150)); }],
  ['deletion on non-worker', t => { t.traceEvents[7].tid = 1; }],
  ['creation after origin deletion', t => { t.traceEvents[3].ts = 101; }],
  ['notification before creation', t => { t.traceEvents[6].ts = 19; }],
  ['invalid process', t => { t.traceEvents[3].pid = -1; }],
  ['invalid thread', t => { t.traceEvents[3].tid = 0; }],
  ['invalid compilation ID', t => { t.traceEvents[3].args.id = NaN; }],
  ['missing compilation ID', t => { t.traceEvents[3].args = {}; }],
  ['invalid clock', t => { t.traceEvents[3].ts = NaN; }],
  ['negative duration', t => { t.traceEvents[5].dur = -1; }],
  ['unsupported creation phase', t => { t.traceEvents[3].ph = 'B'; }],
  ['missing native scope duration', t => { delete t.traceEvents[5].dur; }],
]) test(`native ownership refuses ${name} instead of guessing or returning zero work`, () => {
  const trace = fixture(); change(trace);
  assert.throws(() => analyzeNativeTraceOwnership(trace));
});

for (const input of [null, {}, { traceEvents: null }, { traceEvents: [] }, { traceEvents: [null] }]) {
  test(`native ownership refuses malformed or empty trace ${JSON.stringify(input)}`, () => {
    assert.throws(() => analyzeNativeTraceOwnership(input));
  });
}
