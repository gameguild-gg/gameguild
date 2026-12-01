import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { z } from 'zod';
import type { CodeWorkerRequest } from '../src/contracts.ts';
import { extractionCases } from './extraction-cases.ts';

const root = resolve(import.meta.dirname, '..');
const repo = resolve(root, '../../..');
const probe = resolve(root, 'tests/api-probe/bin/Debug/net10.0/ApiProbe.dll');
const paths = [process.execPath, resolve(root, 'dist/node/worker.mjs'),
  resolve(root, 'dist/runtime'), resolve(repo, 'tools/emception/artifacts/toolchain/release/cdn'),
  process.env.GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL ?? 'chrome'];
const resultSchema = z.strictObject({ passed: z.array(z.boolean()), receiptHash: z.string().regex(/^[a-f0-9]{64}$/) });

function invoke(request: CodeWorkerRequest, configuredPaths: readonly string[] = paths) {
  return spawnSync('dotnet', [probe, ...configuredPaths], {
    cwd: root, input: JSON.stringify({ ...request,
      definition: { ...request.definition, ExerciseType: 'standard-io' },
    }), encoding: 'utf8', timeout: 310_000,
    maxBuffer: 20_000, env: { PATH: process.env.PATH, HOME: process.env.HOME,
      DOTNET_CLI_TELEMETRY_OPTOUT: '1' },
  });
}

for (const suffix of ['CORRECT', 'WRONG']) {
  test(`EMC-API-STDIO-${suffix}: the backend launches and verifies the compiled package`, { timeout: 320_000 }, () => {
    const fixture = extractionCases.find(item => item.id === `EMC-EX-STDIO-${suffix}`);
    assert.ok(fixture);
    const memory = readFileSync('/proc/meminfo', 'utf8');
    const available = Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]);
    const total = Number(/MemTotal:\s+(\d+)/.exec(memory)?.[1]);
    assert.ok(available > Math.max(2 * 1024 * 1024, total * 0.15), 'Insufficient OS memory headroom.');
    const child = invoke(fixture.request);
    assert.equal(child.error, undefined);
    assert.equal(child.signal, null);
    assert.equal(child.status, 0, `Backend executor probe failed: ${child.stderr}`);
    assert.equal(child.stderr, '');
    const receipt = resultSchema.parse(JSON.parse(child.stdout));
    assert.deepEqual(receipt.passed, fixture.passed);
  });
}

test('EMC-API-MISSING-ASSETS: the backend refuses an absent deployment installation', () => {
  const fixture = extractionCases[0];
  assert.ok(fixture);
  const missing = [...paths];
  missing[2] = resolve(root, 'test-results/absent-api-runtime');
  const child = invoke(fixture.request, missing);
  assert.equal(child.error, undefined);
  assert.equal(child.signal, null);
  assert.equal(child.status, 1);
  assert.equal(child.stdout, '');
  assert.equal(child.stderr.trim(), 'Packaged executor probe refused execution.');
});

test('EMC-API-CAPABILITY-UNAVAILABLE: a runtime feature failure cannot become a backend grade receipt', { timeout: 320_000 }, () => {
  const fixture = extractionCases[0];
  assert.ok(fixture);
  const file = fixture.request.definition.Data.Files['main.cpp'];
  assert.ok(file);
  const memory = readFileSync('/proc/meminfo', 'utf8');
  const available = Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]);
  const total = Number(/MemTotal:\s+(\d+)/.exec(memory)?.[1]);
  assert.ok(available > Math.max(2 * 1024 * 1024, total * 0.15), 'Insufficient OS memory headroom.');
  const request = { ...fixture.request, definition: { ...fixture.request.definition,
    Data: { ...fixture.request.definition.Data, Files: { ...fixture.request.definition.Data.Files,
      'main.cpp': { ...file, Content: 'extern "C" void tzset(void); int main(){tzset();return 0;}' },
    } },
  } };
  const child = invoke(request);
  assert.equal(child.error, undefined);
  assert.equal(child.signal, null);
  assert.equal(child.status, 1);
  assert.equal(child.stdout, '');
  assert.equal(child.stderr.trim(), 'Packaged executor probe refused execution.');
});
