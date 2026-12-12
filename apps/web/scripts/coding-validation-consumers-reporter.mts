import type { TestEvent } from 'node:test/reporters';

/** Structured public Node events; the adjacent spec reporter preserves raw diagnostics privately. */
export default async function* report(source: AsyncIterable<TestEvent>): AsyncGenerator<string> {
  const tests: { readonly id: string; readonly file: string | undefined; readonly name: string;
    readonly passed: boolean; readonly skipped: boolean; readonly todo: boolean }[] = [];
  let summary: { readonly counts: unknown; readonly success: boolean } | null = null;
  for await (const event of source) {
    if (event.type === 'test:summary' && event.data.file === undefined) {
      summary = { counts: event.data.counts, success: event.data.success };
    }
    if ((event.type === 'test:pass' || event.type === 'test:fail') && event.data.details.type !== 'suite') {
      const row = event.data;
      tests.push({ id: JSON.stringify([row.file, row.line, row.column, row.nesting, row.testNumber, row.name]),
        file: row.file, name: row.name, passed: event.type === 'test:pass' && !row.skip && !row.todo,
        skipped: Boolean(row.skip), todo: Boolean(row.todo) });
    }
  }
  yield JSON.stringify({ kind: 'coding-consumer-node-report', summary, tests }) + '\n';
}
