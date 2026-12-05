#!/usr/bin/env node
// @ts-check
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { startStackSupervisor } from '../../../scripts/e2e-stack.mjs';
import { assertCoreCodingEvidence } from './coding-cycle-core-contracts.mts';
import { resolveLearnerHostEnvironment } from './coding-learner-browser-contracts.mts';
import { runCoreCodingProof } from './coding-learner-browser-proof.mts';
import { verifyCodingCycleToolchain } from './coding-cycle-toolchain-support.mjs';
import { E2E_ADMIN_TOTP_SECRET } from './sign-in-mfa-support.mjs';
import { writeCodingValidationReport } from './coding-validation-report.mts';
import { assertUnshadowedCodeWorkerFaultControls, createCoreCodingWorkerControl, requireIdleCoreCodingStack } from './coding-cycle-worker-control.mts';

const environment = resolveLearnerHostEnvironment(process.env);
const root = resolve(import.meta.dirname, '../../..');
assertUnshadowedCodeWorkerFaultControls(await readFile(resolve(root, '.env'), 'utf8'));
await requireIdleCoreCodingStack(environment);
await verifyCodingCycleToolchain(resolve(root, 'apps/web/public/emception/manifest.json'));
const executor = resolve(root, 'packages/features/grading-executor-code');
const built = spawnSync(process.execPath, ['build.mjs'], { cwd: executor, stdio: 'inherit' });
if (built.status !== 0) throw new Error(`The official executor build failed (exit ${built.status ?? 'unknown'}).`);
const worker = await createCoreCodingWorkerControl(resolve(executor, 'dist/node/worker.mjs'), environment);
let stop = async () => {};
/** @param {number} code */
const shutdown = (code) => { void stop().finally(() => worker.close()).finally(() => process.exit(code)); };
process.once('SIGINT', () => shutdown(130));
process.once('SIGTERM', () => shutdown(143));
try {
  Object.assign(process.env, {
    Seed__AdminTotpSecret: E2E_ADMIN_TOTP_SECRET,
    CodeGradingWorker__NodeExecutable: process.execPath,
    CodeGradingWorker__ScriptPath: worker.scriptPath,
    CodeGradingWorker__BrowserDirectory: worker.browserDirectory,
    CodeGradingWorker__BrowserChannel: 'chrome',
    CodeGradingWorker__RuntimeDirectory: resolve(executor, 'dist/runtime'),
    CodeGradingWorker__CdnDirectory: resolve(root, 'apps/web/public/emception'),
  });
  stop = await startStackSupervisor();
  const evidence = await runCoreCodingProof(environment, assertCoreCodingEvidence, worker);
  for (const error of [...evidence.errors, ...evidence.cleanupErrors]) console.error(`[coding-official-host] ${error}`);
  console.log(`[coding-official-host] candidate: ${await writeCodingValidationReport(evidence)}`);
  assertCoreCodingEvidence(evidence);
} finally {
  try { await stop(); }
  finally { await worker.close(); }
}
