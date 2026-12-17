import assert from 'node:assert/strict';
import test from 'node:test';
import { extractionCases } from './extraction-cases.ts';
import { createNativeProbe } from './native-probe.mts';

const probe = await createNativeProbe('execution');
for (const language of ['c', 'cpp'] as const) {
  const fixture = extractionCases.find(entry => entry.id === `EMC-EX-FUNCTION-${language.toUpperCase()}-CORRECT`);
  assert.ok(fixture);
  const original = fixture.request;
  const path = `main.${language === 'c' ? 'c' : 'cpp'}`;
  const file = original.definition.Data.Files[path];
  assert.ok(file);
  // The requested function exists; its body calls a missing symbol. The second
  // frozen input expects zero, which the old unknown-import stub fabricated.
  const request = { ...original, definition: { ...original.definition, Data: { ...original.definition.Data,
    Files: { ...original.definition.Data.Files,
      [path]: { ...file, Content: 'extern int missing_native_symbol(int); int twice(int x){return missing_native_symbol(x);}' },
    },
  } } };
  test(`EMC-EXEC-OFFICIAL-${language.toUpperCase()}: unresolved body import produces no receipt`, { timeout: 310_000 },
    () => probe({ id: `EMC-EXEC-OFFICIAL-${language.toUpperCase()}`, request,
      expected: { kind: 'failure', failure: { schemaVersion: 1, phase: 'WebAssembly evaluation', kind: 'execution-failed' } },
    }));
}

const timezone = extractionCases.find(entry => entry.id === 'EMC-EX-FUNCTION-C-CORRECT');
assert.ok(timezone);
const timezoneFile = timezone.request.definition.Data.Files['main.c'];
assert.ok(timezoneFile);
const timezoneRequest = { ...timezone.request, definition: { ...timezone.request.definition,
  Data: { ...timezone.request.definition.Data, Files: { ...timezone.request.definition.Data.Files,
    'main.c': { ...timezoneFile, Content: 'void tzset(void); int twice(int x){tzset();return x*2;}' },
  } },
} };
test('EMC-EXEC-OFFICIAL-TIMEZONE: unavailable capability after entry produces no grade receipt', { timeout: 310_000 },
  () => probe({ id: 'EMC-EXEC-OFFICIAL-TIMEZONE', request: timezoneRequest,
    expected: { kind: 'failure', failure: { schemaVersion: 1, phase: 'WebAssembly evaluation', kind: 'execution-failed' } },
  }));
