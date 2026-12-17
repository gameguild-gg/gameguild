import assert from 'node:assert/strict';
import test from 'node:test';
import { parseResidentMappings, readResidentProcesses } from './rss-diagnostics.mjs';

const mapping = (address, path = '', overrides = {}) => [
  `${address} rw-p 00000000 00:00 0 ${path}`,
  ...Object.entries({ Size: 524288, Rss: 262144, Anonymous: 261120, Private_Dirty: 260096, Swap: 4096, ...overrides })
    .map(([key, value]) => `${key}: ${value} kB`),
  'VmFlags: rd wr mr mw me ac sd',
].join('\n');

test('mapping observations preserve addresses, anonymous bytes and file identity', () => {
  assert.deepEqual(parseResidentMappings(`${mapping('1000-2000')}\n${mapping('3000-4000', '/a path (deleted)', { Rss: 1 })}\n`), [
    { address: '1000-2000', permissions: 'rw-p', path: '', sizeBytes: 536870912, rssBytes: 268435456,
      anonymousBytes: 267386880, privateDirtyBytes: 266338304, swapBytes: 4194304 },
    { address: '3000-4000', permissions: 'rw-p', path: '/a path (deleted)', sizeBytes: 536870912,
      rssBytes: 1024, anonymousBytes: 267386880, privateDirtyBytes: 266338304, swapBytes: 4194304 },
  ]);
});

for (const [name, value] of [
  ['empty', ''], ['absent field', mapping('1000-2000').replace('Swap: 4096 kB', '')],
  ['noninteger', mapping('1000-2000').replace('Rss: 262144 kB', 'Rss: NaN kB')],
  ['negative', mapping('1000-2000').replace('Rss: 262144 kB', 'Rss: -1 kB')],
  ['unit', mapping('1000-2000').replace('Rss: 262144 kB', 'Rss: 262144 MB')],
  ['duplicate', `${mapping('1000-2000')}\nRss: 262144 kB`],
]) {
  test(`invalid mapping cannot become zero: ${name}`, () => {
    assert.throws(() => parseResidentMappings(value), /mapping|metric/i);
  });
}

test('actual process metrics are readable and include nonzero resident mappings', async () => {
  const [process] = await readResidentProcesses([{ id: globalThis.process.pid, type: 'test', cpuTime: 1 }]);
  assert.equal(process.departed, false);
  assert.equal(process.id, globalThis.process.pid);
  assert.ok(process.mappings.some(item => item.rssBytes > 0));
  assert.equal(process.cpuTime, 1);
});

for (const id of [0, -1, 1.5, Number.NaN, '../self']) {
  test(`invalid process ID is rejected before filesystem access: ${id}`, async () => {
    await assert.rejects(readResidentProcesses([{ id, type: 'invalid', cpuTime: 0 }]), /process/i);
  });
}

test('actually departed process is explicit, never a successful zero measurement', async () => {
  const [process] = await readResidentProcesses([{ id: 2_147_483_647, type: 'departed', cpuTime: 0 }]);
  assert.equal(process.departed, true);
  assert.deepEqual(process.mappings, []);
});

test('permission and malformed-metric failures are not treated as departed processes', async () => {
  const processes = [{ id: 123, type: 'renderer', cpuTime: 1 }];
  const denied = Object.assign(new Error('denied'), { code: 'EACCES' });
  await assert.rejects(readResidentProcesses(processes, async () => { throw denied; }), error => error === denied);
  await assert.rejects(readResidentProcesses(processes, async () => ''), /mapping/i);
});
