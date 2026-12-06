import assert from 'node:assert/strict';
import test from 'node:test';
import type { CodeWorkerRequest } from '../src/contracts.ts';
import { extractionCases } from './extraction-cases.ts';
import { createNativeProbe } from './native-probe.mts';

const probe = await createNativeProbe('technical');
for (const family of ['function', 'standard-io'] as const) {
  const fixture = extractionCases.find(entry => entry.id === (family === 'function' ? 'EMC-EX-FUNCTION-CPP-CORRECT' : 'EMC-EX-STDIO-CORRECT'));
  assert.ok(fixture);
  const original = fixture.request;
  const source = original.definition.Data.Files['main.cpp'];
  assert.ok(source);
  const replace = (content: string): CodeWorkerRequest => ({
    ...original,
    definition: { ...original.definition, Data: { ...original.definition.Data,
      Files: { ...original.definition.Data.Files, 'main.cpp': { ...source, Content: content } },
    } },
  });
  test(`CG-${family.toUpperCase()}-COMPILE-001 native: invalid student source retains its category`, { timeout: 310_000 }, () => probe({
    id: `CG-${family.toUpperCase()}-COMPILE-001`, request: replace('int invalid( source syntax'),
    expected: { kind: 'receipt', outcomes: ['compile-error', 'compile-error'] },
  }));
  test(`CG-${family.toUpperCase()}-RUNTIME-001 native: explicit unexpected student exit is not a wrong answer`, { timeout: 310_000 }, () => probe({
    id: `CG-${family.toUpperCase()}-RUNTIME-001`,
    request: replace(`#include <stdlib.h>\n${family === 'function' ? 'int twice(int x){(void)x;_Exit(7);}' : 'int main(){_Exit(7);}'}`),
    expected: { kind: 'receipt', outcomes: ['runtime-error', 'runtime-error'] },
  }));
  test(`CG-${family.toUpperCase()}-TIMEOUT-001 native: the exercise budget cannot produce a fabricated receipt`, { timeout: 310_000 }, () => probe({
    id: `CG-${family.toUpperCase()}-TIMEOUT-001`,
    request: replace(family === 'function' ? 'int twice(int x){volatile int running=1;while(running){}return x;}' : 'int main(){volatile int running=1;while(running){}return 0;}'),
    expected: { kind: 'failure', failure: { schemaVersion: 1, phase: 'WebAssembly evaluation', kind: 'runtime-budget-exceeded' } },
  }));
}
