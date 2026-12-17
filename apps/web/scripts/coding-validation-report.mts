import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createCodingValidationCandidate } from './coding-validation-evidence.mts';
import type { CodingValidationCandidate } from './coding-validation-contracts.mts';

export interface RecordedCodingValidationReport {
  readonly directory: string;
  readonly candidate: CodingValidationCandidate;
}

export async function recordCodingValidationReport(source: unknown,
  root = resolve(import.meta.dirname, '../test-results/coding-grading-validation')): Promise<RecordedCodingValidationReport> {
  const candidate = createCodingValidationCandidate(source);
  await mkdir(root, { recursive: true, mode: 0o700 });
  const directory = await mkdtemp(join(root, 'candidate-'));
  const markdown = [
    '# Coding validation candidate', '',
    'Canonical status is unchanged. Human acceptance and unobserved obligations remain open.', '',
    `Source: ${candidate.sourceKind}`, `Commit: ${candidate.commit}`,
    `Execution layer: ${candidate.executionLayer}`,
    `Original source oracle: ${candidate.sourceOraclePassed ? 'passed' : 'failed'}`,
    `Failure category: ${candidate.sourceFailure ?? 'none'}`,
    `Configured web: ${candidate.environment.webBaseUrl}`, `Configured API: ${candidate.environment.apiBaseUrl}`,
    ...(candidate.executionLayer === 'isolated-runtime' ? ['Configured host/API are not contacted by this runtime-only proof.'] : []), '',
    ...(candidate.executionLayer === 'contract' ? ['Configured host/API are not contacted by this contract-only proof.'] : []), '',
    ...(candidate.sourceKind === 'actual-runtime-coding-consumers'
      ? ['Bounded coding-core consumer proof. The independent SDK browser-only opt-in remains explicitly not run; no blanket SDK/environment acceptance is implied.'] : []), '',
    'Expected binding (harness contract, not a newly observed API binding):', '',
    '`code-assessment-type@1` / `code-wasm-review@1` / `code-files`',
    `Artifact SHA-256: ${candidate.expectedBinding.artifactSha256 ?? (candidate.executionLayer === 'contract' ? 'not executed by this contract proof' : 'not executed by authoring')}`, '',
    'Delivery ownership is separate from the original source oracle and canonical status.', '',
    '| Delivery | Candidate Status | Passed | Pending | Failed |', '| --- | --- | --- | --- | --- |',
    ...candidate.deliveryScopes.map(entry => `| ${entry.delivery} | ${entry.status} | ${entry.passedCaseIds.length} | ${entry.pendingCaseIds.length} | ${entry.failedCaseIds.length} |`), '',
    ...candidate.deliveryScopes.map(entry => `${entry.delivery} required cases: ${entry.requiredCaseIds.join(', ')}`), '',
    '| Case | Candidate Status | Evidence |', '| --- | --- | --- |',
    ...candidate.cases.map((entry) => `| ${entry.id} | ${entry.status} | ${entry.evidence} |`), '',
  ].join('\n');
  await writeFile(join(directory, 'report.json'), JSON.stringify(candidate, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  await writeFile(join(directory, 'report.md'), markdown, { mode: 0o600, flag: 'wx' });
  return { directory, candidate };
}

export async function writeCodingValidationReport(source: unknown,
  root = resolve(import.meta.dirname, '../test-results/coding-grading-validation')): Promise<string> {
  const recorded = await recordCodingValidationReport(source, root);
  if (!recorded.candidate.sourceOraclePassed) throw new Error(`Coding source oracle failed; candidate: ${recorded.directory}`);
  return recorded.directory;
}
