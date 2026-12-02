import assert from 'node:assert/strict';
import test from 'node:test';
import { parseResidentRollup } from './resident-rollup.mjs';

const sample = `1000-2000 ---p 00000000 00:00 0 [rollup]
Rss: 1024 kB
Pss: 768 kB
Private_Clean: 32 kB
Private_Dirty: 512 kB
Anonymous: 512 kB
Swap: 16 kB
Pss_Anon: 512 kB
`;

test('rollups preserve RSS separately from proportional/shared and private memory', () => {
  assert.deepEqual(parseResidentRollup(sample), { rssBytes: 1048576, pssBytes: 786432,
    privateBytes: 557056, anonymousBytes: 524288, swapBytes: 16384 });
});

for (const field of ['Rss', 'Pss', 'Private_Clean', 'Private_Dirty', 'Anonymous', 'Swap']) {
  test(`missing ${field} is not zero memory`, () => {
    assert.throws(() => parseResidentRollup(sample.replace(new RegExp(`^${field}:.*\\n`, 'm'), '')), /Missing/);
  });
  test(`duplicate ${field} is not silently accepted`, () => {
    assert.throws(() => parseResidentRollup(`${sample}${field}: 0 kB\n`), /Invalid/);
  });
}

for (const value of ['-1', 'NaN', '1.5', '9007199254740992', '2 MB']) {
  test(`malformed rollup ${value} fails explicitly`, () => {
    assert.throws(() => parseResidentRollup(sample.replace('1024 kB', value)), /Invalid/);
  });
}
