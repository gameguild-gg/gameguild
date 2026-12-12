import { CODING_CONSUMER_TEST_FILES } from './coding-validation-consumers-contracts.mts';
import type { CodingConsumerSuiteKey, CodingConsumerSuiteObservation, CodingConsumerTestObservation } from './coding-validation-consumers-contracts.mts';
import type { CodingParityCommandResult } from './coding-validation-parity-contracts.mts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function object(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new TypeError('Consumer report needs an object.');
  return value;
}
function array(value: unknown): readonly unknown[] {
  if (!Array.isArray(value)) throw new TypeError('Consumer report needs a complete array.');
  return value;
}
function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('Consumer report needs named test identities.');
  return value;
}
function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0 || value > 100_000)
    throw new TypeError('Consumer report needs bounded integer counts.');
  return value;
}

export function readCodingConsumerSuiteReport(key: CodingConsumerSuiteKey, value: unknown,
  reportSha256: string, command: CodingParityCommandResult): CodingConsumerSuiteObservation {
  const report = object(value);
  const required = CODING_CONSUMER_TEST_FILES[key];
  function file(value: unknown): string {
    const name = text(value).replaceAll('\\', '/');
    const matches = required.filter(path => name === path || name.endsWith(`/${path}`));
    const match = matches[0];
    if (matches.length !== 1 || !match) throw new TypeError('Consumer report contains a foreign test file.');
    return match;
  }
  let tests: CodingConsumerTestObservation[];
  let total: number;
  let passed: number;
  if (key === 'ui') {
    const files = array(report.testResults).map(object);
    if (report.success !== true || files.length !== required.length || report.numFailedTestSuites !== 0 || report.numPendingTestSuites !== 0 ||
      ['numFailedTests', 'numPendingTests', 'numTodoTests'].some(field => report[field] !== 0))
      throw new TypeError('Consumer Jest report contains a failed/skipped or missing suite.');
    tests = files.flatMap(entry => {
      const path = file(entry.name);
      if (entry.status !== 'passed' || entry.message !== '') throw new TypeError('Consumer Jest suite failed.');
      const rows = array(entry.assertionResults).map(value => {
        const row = object(value);
        const name = text(row.fullName);
        if (row.status !== 'passed' || array(row.failureMessages).length) throw new TypeError('Consumer Jest test failed or was skipped.');
        return { id: JSON.stringify([path, name]), file: path, name, passed: true };
      });
      if (!rows.length) throw new TypeError('Consumer Jest file has no tests.');
      return rows;
    });
    total = count(report.numTotalTests);
    passed = count(report.numPassedTests);
  } else {
    const summary = object(report.summary);
    const counts = object(summary.counts);
    if (report.kind !== 'coding-consumer-node-report' || summary.success !== true ||
      ['failed', 'cancelled', 'skipped', 'todo'].some(field => counts[field] !== 0))
      throw new TypeError('Consumer Node report contains failed/skipped/cancelled tests.');
    tests = array(report.tests).map(value => {
      const row = object(value);
      const path = file(row.file);
      const name = text(row.name);
      if (row.passed !== true || row.skipped !== false || row.todo !== false || name === row.file)
        throw new TypeError('Consumer Node report needs actual assertions, not a skipped/file-wrapper pass.');
      return { id: text(row.id), name, file: path, passed: true };
    });
    total = count(counts.tests);
    passed = count(counts.passed);
  }
  if (!tests.length || tests.length !== total || passed !== total || new Set(tests.map(row => row.id)).size !== total ||
    required.some(path => !tests.some(row => row.file === path))) throw new TypeError('Consumer summary disagrees with its complete unique rows.');
  return { key, runner: key === 'ui' ? 'jest' : 'node', reportSha256, command,
    total, passed, failed: 0, skipped: 0, cancelled: 0, todo: 0, tests };
}
