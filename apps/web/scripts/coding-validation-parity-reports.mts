import { createRequire } from 'node:module';
import { CODING_PARITY_TEST_FILES } from './coding-validation-parity-contracts.mts';
import type { CodingParityCommandObservation, CodingParitySuiteObservation } from './coding-validation-parity-contracts.mts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function object(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new TypeError('Parity report requires an object.');
  return value;
}
function list(value: unknown): readonly unknown[] {
  if (!Array.isArray(value)) throw new TypeError('Parity report requires an array.');
  return value;
}
function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('Parity report requires named tests.');
  return value;
}
function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0 || value > 100_000)
    throw new TypeError('Parity report requires bounded integer counters.');
  return value;
}
function unique(values: readonly string[]): void {
  if (!values.length || new Set(values).size !== values.length) throw new TypeError('Parity report requires nonempty unique test identities.');
}

export function readCodingParityVitestReport(value: unknown, reportSha256: string,
  command: CodingParityCommandObservation): CodingParitySuiteObservation {
  const report = object(value);
  const files = list(report.testResults).map(object);
  if (report.success !== true || report.numFailedTestSuites !== 0 || report.numPendingTestSuites !== 0 || files.length !== 2 ||
      !CODING_PARITY_TEST_FILES.every(path => files.filter(file => text(file.name).endsWith(`/apps/web/${path}`)).length === 1))
    throw new TypeError('Parity requires both complete successful original TS files.');
  const tests = files.flatMap(file => {
    if (file.status !== 'passed' || file.message !== '') throw new TypeError('Parity cannot ignore a failed TS suite.');
    const rows = list(file.assertionResults).map(value => {
      const row = object(value);
      if (row.status !== 'passed' || list(row.failureMessages).length) throw new TypeError('Parity cannot ignore failed or skipped TS tests.');
      const name = text(row.fullName);
      return { id: name, name, passed: true };
    });
    if (!rows.length) throw new TypeError('Parity cannot certify an empty TS file.');
    return rows;
  });
  unique(tests.map(row => row.name));
  if (count(report.numTotalTests) !== tests.length || count(report.numPassedTests) !== tests.length ||
      report.numFailedTests !== 0 || report.numPendingTests !== 0 || report.numTodoTests !== 0)
    throw new TypeError('Parity TS summary disagrees with its actual rows.');
  return { runner: 'vitest', reportSha256, command, total: tests.length, passed: tests.length, failed: 0, skipped: 0, tests };
}

// jsdom is an existing declared dependency without local TS declarations.
// Keep its boundary unknown and validate every constructor/DOM return value.
function invoke(owner: unknown, method: string, args: readonly unknown[] = []): unknown {
  const fn = object(owner)[method];
  if (typeof fn !== 'function') throw new TypeError('Parity XML parser lacks the required DOM operation.');
  return Reflect.apply(fn, owner, args);
}
function elements(document: unknown, name: string): readonly unknown[] {
  const collection = object(invoke(document, 'getElementsByTagNameNS', ['http://microsoft.com/schemas/VisualStudio/TeamTest/2010', name]));
  return Array.from({ length: count(collection.length) }, (_, index) => invoke(collection, 'item', [index]));
}
function attribute(element: unknown, name: string): string {
  return text(invoke(element, 'getAttribute', [name]));
}

export function readCodingParityTrxReport(xml: string, reportSha256: string,
  command: CodingParityCommandObservation): CodingParitySuiteObservation {
  const library: unknown = createRequire(import.meta.url)('jsdom');
  const constructor = object(library).JSDOM;
  if (typeof constructor !== 'function') throw new TypeError('Parity requires its declared XML parser.');
  const parsed: unknown = Reflect.construct(constructor, [xml, { contentType: 'application/xml' }]);
  const window = object(parsed).window;
  try {
    const document = object(object(window).document);
    const roots = elements(document, 'TestRun');
    const summaries = elements(document, 'ResultSummary');
    const counters = elements(document, 'Counters');
    if (document.doctype !== null || roots.length !== 1 || summaries.length !== 1 || counters.length !== 1 ||
        object(document.documentElement).localName !== 'TestRun' || attribute(summaries[0], 'outcome') !== 'Completed')
      throw new TypeError('Parity requires a complete original TRX document.');
    const rows = elements(document, 'UnitTestResult');
    const tests = rows.map(row => {
      if (attribute(row, 'outcome') !== 'Passed') throw new TypeError('Parity cannot ignore failed/skipped backend tests.');
      return { id: attribute(row, 'testId'), name: attribute(row, 'testName'), passed: true };
    });
    unique(tests.map(row => row.id));
    for (const name of ['total', 'executed', 'passed', 'failed', 'error', 'timeout', 'aborted', 'inconclusive',
      'passedButRunAborted', 'notRunnable', 'notExecuted', 'disconnected', 'warning', 'completed', 'inProgress', 'pending']) {
      const raw = attribute(counters[0], name);
      if (!/^\d+$/.test(raw) || count(Number(raw)) !== (['total', 'executed', 'passed'].includes(name) ? tests.length : 0))
        throw new TypeError('Parity TRX summary disagrees with its complete results.');
    }
    return { runner: 'vstest', reportSha256, command, total: tests.length, passed: tests.length, failed: 0, skipped: 0, tests };
  } finally { invoke(window, 'close'); }
}
