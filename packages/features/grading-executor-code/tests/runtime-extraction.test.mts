import test from 'node:test';
import { extractionCases } from './extraction-cases.ts';
import { createNativeProbe } from './native-probe.mts';

const probe = await createNativeProbe('extraction');
for (const fixture of extractionCases) {
  test(`package ${fixture.id}`, { timeout: 310_000 }, () => probe({
    id: fixture.id, request: fixture.request, expected: { kind: 'receipt', outcomes: fixture.outcomes },
  }));
}
