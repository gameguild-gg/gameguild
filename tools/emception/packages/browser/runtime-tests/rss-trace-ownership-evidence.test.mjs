import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { resolve, basename } from 'node:path';
import test from 'node:test';
import { analyzeNativeTraceOwnership } from './rss-trace-ownership.ts';
import { assertIsolationPlateau } from './resource-isolation-oracle.mjs';

test('EMC-RSS-TRACE-OWNERSHIP: preserved capture separates page notification from worker work', async () => {
  const capturePath = process.env.EMCEPTION_NATIVE_TRACE_REPORT;
  const compilerPath = process.env.EMCEPTION_NATIVE_COMPILER_REPORT;
  assert.ok(capturePath?.trim() && compilerPath?.trim(), 'Explicit preserved capture and nontraced compiler reports are required');
  const captureBytes = await readFile(capturePath);
  const compilerBytes = await readFile(compilerPath);
  const capture = JSON.parse(captureBytes);
  const compiler = JSON.parse(compilerBytes);
  assert.equal(capture.passed, true, 'The historical traced pass must remain explicit');
  assert.equal(capture.traceFailure, undefined, 'Capture did not complete successfully');
  assert.equal(capture.nativeTrace, 'native-trace.json');
  assert.deepEqual(capture.errors, []);
  assert.equal(capture.observations.length, 5);
  assert.equal(capture.workerEvents.filter(event => event.event === 'created').length, 5);
  assert.equal(capture.workerEvents.filter(event => event.event === 'closed').length, 5);
  assert.equal(compiler.passed, false, 'The independent nontraced failure must not be promoted');
  assert.equal(compiler.traceEnabled, false);
  assert.equal(compiler.observations.length, 5);
  assert.equal(compiler.errors.length, 1);
  assert.match(compiler.errors[0], /Post-disposal RSS/);
  assert.throws(() => assertIsolationPlateau(compiler.observations), /Post-disposal RSS/);
  const traceBytes = await readFile(resolve(capturePath, '..', capture.nativeTrace));
  const ownership = analyzeNativeTraceOwnership(JSON.parse(traceBytes));
  assert.equal(ownership.workers.length, 5);
  assert.equal(ownership.compilations.length, 20);
  assert.equal(ownership.compilations.filter(origin => origin.initiator === 'dedicated-worker').length, 15);
  assert.equal(ownership.compilations.filter(origin => origin.initiator === 'renderer-main').length, 5);
  assert(ownership.compilations.every(origin => origin.notificationsAfterOriginDeletion === 0));
  assert.equal(ownership.notificationsAfterLastWorkerDeletion.length, 1);
  const late = ownership.notificationsAfterLastWorkerDeletion[0];
  assert.equal(late.initiator, 'renderer-main');
  assert.equal(ownership.unownedScopesOverlappingOrAfterLastWorkerDeletion, 0);
  assert.ok(ownership.unownedNativeScopes > 0, 'Do not remove scopes that lack module ownership');
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  const sources = ['rss-trace-ownership-contract.ts', 'rss-trace-ownership.ts', 'rss-trace-ownership.test.mjs',
    'rss-trace-ownership-evidence.test.mjs'];
  const sourceHashes = {};
  for (const file of sources) sourceHashes[file] = hash(await readFile(resolve(import.meta.dirname, file)));
  const parent = resolve(import.meta.dirname, '../test-results/rss-trace-ownership');
  await mkdir(parent, { recursive: true });
  const evidence = await mkdtemp(resolve(parent, 'analysis-'));
  await writeFile(resolve(evidence, 'report.json'), JSON.stringify({ analysisPassed: true, productionRepair: false,
    resourceAcceptance: 'not-assessed', browserReplay: false, sourceHashes,
    capture: { path: resolve(capturePath), sha256: hash(captureBytes), passed: capture.passed },
    trace: { filename: basename(capture.nativeTrace), sha256: hash(traceBytes), byteLength: traceBytes.length },
    nontracedCompiler: { path: resolve(compilerPath), sha256: hash(compilerBytes), passed: compiler.passed },
    ownership }, null, 2) + '\n');
  console.log(`[emception-trace-ownership] evidence: ${evidence}`);
});
