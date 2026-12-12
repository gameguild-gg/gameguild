import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { CODING_VALIDATION_CASES } from './coding-validation-catalog.mts';
import { resolveCodingHostEnvironment } from './coding-host-environment.mjs';
import { CODING_VALIDATION_SOURCE_PATHS } from './coding-validation-evidence.mts';
import { createCodingValidationHostPorts, CODING_VALIDATION_HOST_SOURCE_PATHS } from './coding-validation-host.mts';
import { planCodingValidationExecution } from './coding-validation-orchestration.mts';
import { recordCodingValidationReport } from './coding-validation-report.mts';
import { createCodingValidationProfileReport, executeCodingValidationProfile, planCodingValidationProfile } from './coding-validation-profiles.mts';
import type { CodingValidationProfileReport } from './coding-validation-profile-contracts.mts';
import type { CodingValidationExecutionIdentity } from './coding-validation-orchestration-contracts.mts';

export interface CodingValidationProfileEntryOptions {
  readonly rootDirectory: string;
  readonly signal?: AbortSignal;
  readonly createPorts?: typeof createCodingValidationHostPorts;
}
export interface CodingValidationProfileEntryOutput {
  readonly directory: string;
  readonly report: CodingValidationProfileReport & { readonly provenance: CodingValidationExecutionIdentity | null };
}

export async function runCodingValidationProfileEntry(profile: unknown,
  options: CodingValidationProfileEntryOptions): Promise<CodingValidationProfileEntryOutput> {
  const plan = planCodingValidationProfile(profile, CODING_VALIDATION_CASES);
  const environment = resolveCodingHostEnvironment({ ...process.env, E2E_RUN: '1' });
  const rootDirectory = resolve(options.rootDirectory);
  const parent = join(rootDirectory, 'apps/web/test-results/coding-grading-validation');
  await mkdir(parent, { recursive: true, mode: 0o700 });
  const directory = await mkdtemp(join(parent, `profile-${plan.profile}-`));
  const ports = (options.createPorts ?? createCodingValidationHostPorts)({ rootDirectory, environment,
    sourceKinds: planCodingValidationExecution(plan.selection).groups.map(group => group.sourceKind),
    logDirectory: join(directory, 'logs'), signal: options.signal });
  let provenance: CodingValidationExecutionIdentity | null = null;
  const observedPorts = { ...ports, async captureIdentity(kind: Parameters<typeof ports.captureIdentity>[0]) {
    const identity = await ports.captureIdentity(kind);
    const paths = new Set([...CODING_VALIDATION_SOURCE_PATHS[kind], ...CODING_VALIDATION_HOST_SOURCE_PATHS]);
    const entries = Object.entries(identity.sourceHashes);
    if (!/^[a-f\d]{40}$/.test(identity.commit) || !isDeepStrictEqual(identity.environment, environment) ||
        entries.length !== paths.size || entries.some(([path, hash]) => !paths.has(path) || !/^[a-f\d]{64}$/.test(hash)))
      throw new TypeError('Profile provenance must match its complete reviewed source scope.');
    if (provenance && (identity.commit !== provenance.commit || !isDeepStrictEqual(identity.environment, provenance.environment) ||
        entries.some(([path, hash]) => provenance?.sourceHashes[path] !== undefined && provenance.sourceHashes[path] !== hash)))
      throw new TypeError('The coding profile source changed between groups.');
    provenance = { commit: identity.commit, environment: { ...environment }, sourceHashes: {
      ...provenance?.sourceHashes, ...Object.fromEntries(entries),
    } };
    return identity;
  } };
  const execution = await executeCodingValidationProfile(plan, observedPorts, async source => {
    await recordCodingValidationReport(source, directory);
  });
  const reason: unknown = options.signal?.reason;
  const report = { ...createCodingValidationProfileReport(plan, execution, reason === 'SIGINT' || reason === 'SIGTERM' ? reason : null), provenance };
  await writeFile(join(directory, 'report.json'), JSON.stringify(report, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  return { directory, report };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const profile = process.argv[2];
  if (process.argv.length !== 3 || (profile !== 'smoke' && profile !== 'full')) {
    console.error('Usage: pnpm coding:validation:smoke | pnpm coding:validation:full');
    process.exitCode = 1;
  } else {
    const controller = new AbortController();
    const interrupt = () => { controller.abort('SIGINT'); };
    const terminate = () => { controller.abort('SIGTERM'); };
    process.once('SIGINT', interrupt);
    process.once('SIGTERM', terminate);
    try {
      console.log(`[coding:validation] Running ${profile} with the original complete source oracles. Human acceptance remains separate.`);
      const output = await runCodingValidationProfileEntry(profile, { rootDirectory: resolve(import.meta.dirname, '../../..'), signal: controller.signal });
      console.log(`[coding:validation] ${profile} report: ${output.directory}`);
      console.log(JSON.stringify({ profile: output.report.profile, status: output.report.status, exitCode: output.report.exitCode,
        requestedCases: output.report.execution.requestedCaseIds.length, failure: output.report.execution.failure,
        groups: output.report.execution.groups.map(group => ({ sourceKind: group.sourceKind, status: group.status,
          verifiedCases: group.verifiedCaseIds.length, failure: group.failure })), humanAcceptance: output.report.humanAcceptance.status,
        planCompletionCertified: false, canonicalStatusUpdated: false }));
      process.exitCode = controller.signal.reason === 'SIGINT' ? 130 : controller.signal.reason === 'SIGTERM' ? 143 : output.report.exitCode;
    } catch {
      console.error('[coding:validation] The test profile did not complete. Required failures and private evidence remain unapproved.');
      process.exitCode = controller.signal.reason === 'SIGINT' ? 130 : controller.signal.reason === 'SIGTERM' ? 143 : 1;
    } finally {
      process.off('SIGINT', interrupt);
      process.off('SIGTERM', terminate);
    }
  }
}
