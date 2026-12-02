import assert from 'node:assert/strict';
import test from 'node:test';
import { BROWSER_QUIESCENCE_LIMITS as limits } from './browser-quiescence-contract.ts';
import { waitForBrowserQuiescence } from './browser-quiescence.ts';

const processes = (cpu = 1) => [{ id: 1, type: 'browser', cpuTime: 0 }, { id: 2, type: 'renderer', cpuTime: cpu }];
function fixture({ sample = () => ({ processInfo: processes() }), workers = () => [], sleep } = {}) {
  let time = 0;
  const observations = [];
  const calls = [];
  const dependencies = { page: { workers }, connection: { send: async method => {
    calls.push(method); return sample(time, calls.length);
  } }, now: () => time, sleep: async milliseconds => { time += sleep ? sleep(milliseconds) : milliseconds; },
  observe: observation => observations.push(observation) };
  return { dependencies, observations, calls };
}

test('idle browser requires the full two-second CPU window, without reading RSS or mutating it', async () => {
  const { dependencies, observations, calls } = fixture();
  const result = await waitForBrowserQuiescence(dependencies);
  assert.equal(result.elapsedMs, limits.idleMs);
  assert.equal(observations.length, 5);
  assert.equal(observations[0].cpuRatio, null);
  assert.deepEqual(result.samples, observations);
  assert.deepEqual(new Set(calls), new Set(['SystemInfo.getProcessInfo']));
});

test('native CPU work after Worker deletion is not idle', async () => {
  const { dependencies, observations } = fixture({ sample: time => ({ processInfo: processes(Math.min(time, 15_000) / 1000) }) });
  const result = await waitForBrowserQuiescence(dependencies);
  assert.equal(result.elapsedMs, 17_000);
  assert.ok(observations.some(sample => sample.cpuRatio === 1));
});

test('a late native burst resets the continuous idle window', async () => {
  const { dependencies } = fixture({ sample: time => ({ processInfo: processes(time < 1500 ? 0 : 1) }) });
  assert.equal((await waitForBrowserQuiescence(dependencies)).elapsedMs, 3500);
});

test('CPU demand is summed across processes, not averaged or restricted to the page', async () => {
  const { dependencies } = fixture({ sample: time => ({ processInfo: processes(time * .03 / 1000)
    .map(process => ({ ...process, cpuTime: time * .03 / 1000 })) }) });
  await assert.rejects(waitForBrowserQuiescence(dependencies), /did not become idle/);
});

test('new processes reset the window without interpreting their historical CPU as a delta', async () => {
  const { dependencies } = fixture({ sample: time => ({ processInfo: [
    ...processes(), ...(time >= 1500 ? [{ id: 3, type: 'GPU', cpuTime: 20 }] : []),
  ] }) });
  assert.equal((await waitForBrowserQuiescence(dependencies)).elapsedMs, 3500);
});

test('departed processes reset the window rather than cancelling other CPU demand', async () => {
  const { dependencies } = fixture({ sample: time => ({ processInfo: [
    ...processes(), ...(time < 1500 ? [{ id: 3, type: 'GPU', cpuTime: 20 }] : []),
  ] }) });
  assert.equal((await waitForBrowserQuiescence(dependencies)).elapsedMs, 3500);
});

test('unending native work times out and retains all observations', async () => {
  const { dependencies, observations } = fixture({ sample: time => ({ processInfo: processes(time / 1000) }) });
  await assert.rejects(waitForBrowserQuiescence(dependencies), /did not become idle/);
  assert.ok(observations.length >= 59);
  assert.ok(observations.every(sample => sample.elapsedMs <= limits.timeoutMs));
});

test('a regressing per-process CPU counter fails instead of producing a quiet sample', async () => {
  const { dependencies } = fixture({ sample: time => ({ processInfo: processes(time ? 1 : 2) }) });
  await assert.rejects(waitForBrowserQuiescence(dependencies), /regress/);
});

for (const [name, sample] of [
  ['missing metrics', undefined], ['empty processes', { processInfo: [] }],
  ['missing renderer', { processInfo: [processes()[0]] }],
  ['missing browser', { processInfo: [processes()[1]] }],
  ['duplicate PID', { processInfo: [...processes(), processes()[1]] }],
  ['zero PID', { processInfo: [processes()[0], { id: 0, type: 'renderer', cpuTime: 1 }] }],
  ['invalid type', { processInfo: [processes()[0], { id: 2, type: '', cpuTime: 1 }] }],
  ...[NaN, Infinity, -1, '1', undefined].map(value => [`invalid CPU ${value}`, { processInfo: [processes()[0], { id: 2, type: 'renderer', cpuTime: value }] }]),
]) test(name, async () => {
  const { dependencies } = fixture({ sample: () => sample });
  await assert.rejects(waitForBrowserQuiescence(dependencies), /process|CPU|metrics/);
});

test('live Worker is refused before any metrics request', async () => {
  const { dependencies, calls } = fixture({ workers: () => [{}] });
  await assert.rejects(waitForBrowserQuiescence(dependencies), /workers/);
  assert.equal(calls.length, 0);
});

test('Worker appearing during observation fails', async () => {
  let checks = 0;
  const { dependencies } = fixture({ workers: () => ++checks > 2 ? [{}] : [] });
  await assert.rejects(waitForBrowserQuiescence(dependencies), /workers/);
});

test('protocol errors are not turned into idle samples', async () => {
  const failure = new Error('transport error');
  const { dependencies } = fixture({ sample: () => { throw failure; } });
  await assert.rejects(waitForBrowserQuiescence(dependencies), error => error === failure);
});

test('non-advancing observation clock fails', async () => {
  const { dependencies } = fixture({ sleep: () => 0 });
  await assert.rejects(waitForBrowserQuiescence(dependencies), /clock/);
});

test('expired budget cannot be accepted even with idle counters', async () => {
  const { dependencies } = fixture({ sleep: () => limits.timeoutMs + 1 });
  await assert.rejects(waitForBrowserQuiescence(dependencies), /did not become idle/);
});
