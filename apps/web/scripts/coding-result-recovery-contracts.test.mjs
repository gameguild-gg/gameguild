// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assertCodingResultRecovery, selectCodingMonacoTransport } from './coding-result-recovery-contracts.mts';

/** @type {readonly import('./coding-result-recovery-contracts.mts').CodingResultRecoveryEvidence[]} */
const complete = /** @type {const} */ (['function', 'standard-io']).flatMap(family =>
  /** @type {const} */ (['editor-module', 'runtime-manifest']).flatMap(fault => /** @type {const} */ (['light', 'dark']).map(theme => ({
    family, fault, theme, failureContrast: 7, themePersistedAfterReload: true,
    transport: /** @type {const} */ ('network-aborted'), requestsFailed: fault === 'editor-module' ? 2 : 1,
    memberSessionVerified: true, releasedResultVisible: true, frozenSourceReadOnly: true,
    submitDisabled: true, explicitFailureVisible: true, academicSnapshotsUnchanged: true,
    academicWrites: 0, noFabricatedLocalResult: true, reloadRestoresEditorAndResult: true,
    runtimeWorkersDrained: true,
  }))));

test('released result recovery needs every family/fault/theme exactly once', () => {
  assert.doesNotThrow(() => assertCodingResultRecovery(complete));
  assert.throws(() => assertCodingResultRecovery([]), /result recovery/i);
  for (const [index, row] of complete.entries()) {
    assert.throws(() => assertCodingResultRecovery(complete.filter(entry => entry !== row)), /result recovery/i);
    assert.throws(() => assertCodingResultRecovery([...complete, row]), /result recovery/i);
    assert.throws(() => assertCodingResultRecovery(complete.map(entry => entry === row ? complete[(index + 1) % complete.length] : entry)), /result recovery/i);
  }
});

test('released result recovery rejects unreadable, nonfinite and unsupported theme observations', () => {
  for (const [key, values] of Object.entries({
    failureContrast: [0, 2.766144779174141, 4.49, 21.01, -1, NaN, Infinity, '7', null],
    theme: ['', 'system', 'standalone'], themePersistedAfterReload: [false, undefined],
  })) for (const value of values) {
    const rejected = structuredClone(complete);
    Reflect.set(rejected[0], key, value);
    assert.throws(() => assertCodingResultRecovery(rejected), /result recovery/i, key);
  }
  for (const ratio of [4.5, 21]) assert.doesNotThrow(() => assertCodingResultRecovery(
    complete.map(row => ({ ...row, failureContrast: ratio })),
  ));
});

test('released result recovery rejects every missing or false observation', () => {
  for (const [index, row] of complete.entries()) {
    for (const [key, value] of Object.entries(row)) {
      const absent = structuredClone(complete);
      Reflect.deleteProperty(absent[index], key);
      assert.throws(() => assertCodingResultRecovery(absent), /result recovery/i, key);
      if (value === true) {
        const rejected = structuredClone(complete);
        Reflect.set(rejected[index], key, false);
        assert.throws(() => assertCodingResultRecovery(rejected), /result recovery/i, key);
      }
    }
    for (const [key, values] of Object.entries({ requestsFailed: [0, 1, 2, 3, -1, NaN].filter(value => value !== row.requestsFailed), academicWrites: [1, -1, NaN], transport: ['http-503', 'mock'] })) {
      for (const value of values) {
        const rejected = structuredClone(complete);
        Reflect.set(rejected[index], key, value);
        assert.throws(() => assertCodingResultRecovery(rejected), /result recovery/i, key);
      }
    }
  }
});

test('Monaco fault targets exactly the actually loaded local API module', () => {
  const origin = 'http://localhost:3000';
  const selected = `${origin}/_next/static/chunks/10i__monaco-editor_esm_vs_editor_editor_api_0_4qpch7gv-nc.js`;
  assert.equal(selectCodingMonacoTransport(origin, [
    `${origin}/_next/static/chunks/app.js`,
    `${origin}/_next/static/chunks/monaco-editor_esm_vs_editor_editor_worker_x.js`,
    selected, selected,
  ]), selected);
});

test('Monaco fault selector refuses absent, ambiguous or untrusted resources', () => {
  const origin = 'http://localhost:3000';
  const path = '/_next/static/chunks/10i__monaco-editor_esm_vs_editor_editor_api_x.js';
  for (const resources of [[], [`https://cdn.example.test${path}`], [`${origin}${path}.map`],
    [`${origin}${path}?token=secret`], [`http://user:password@localhost:3000${path}`],
    [`${origin}/unrelated${path}`], [`${origin}${path}`, `${origin}${path.replace('_x.js', '_y.js')}`],
  ]) assert.throws(() => selectCodingMonacoTransport(origin, resources), /Monaco transport/i);
});
