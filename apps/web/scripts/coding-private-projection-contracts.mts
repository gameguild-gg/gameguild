export const CODING_PRIVATE_PROJECTION_STAGES = [
  'delivery', 'after-practice', 'withheld', 'released', 'fresh-session',
] as const;

export const CODING_PRIVATE_PROJECTION_CASE_ID = 'CG-PROJECTION-PRIVATE-001';

export interface CodingLearnerStorageScope {
  readonly tenantId: string;
  readonly userId: string;
  readonly revisionId: string;
  readonly submissionId: string;
  readonly publicPath: string;
  readonly workspaceId: string;
}

export interface CodingLearnerStorageObservation {
  readonly localRecords: number;
  readonly sessionRecords: number;
  readonly ownedWorkspaceRecords: number;
  /** Persisted public edits, not the unchanged public seed. */
  readonly publicWorkspaceFiles: number;
  readonly workspaceMatchesScope: boolean;
  readonly privateLeaks: number;
}

export interface CodingPrivateProjectionEvidence {
  readonly family: 'function' | 'standard-io';
  readonly stage: (typeof CODING_PRIVATE_PROJECTION_STAGES)[number];
  readonly memberSessionVerified: boolean;
  readonly sameSubmissionRevision: boolean;
  readonly ownerDefinitionStatus: number;
  readonly learnerDefinitionStatus: number;
  readonly publicDefinitionStatus: number;
  readonly runtimeStatus: number;
  readonly publicFileCount: number;
  readonly publicTestCount: number;
  readonly privateTestCount: number;
  readonly referenceSolutionCount: number;
  readonly ownerPrivateCanariesVerified: boolean;
  readonly publicProjectionMatched: boolean;
  readonly workspaceTabsMatched: boolean;
  readonly documentScanned: boolean;
  readonly responseReads: number;
  readonly browserLogObserverActive: boolean;
  readonly browserLogRecords: number;
  readonly storage: CodingLearnerStorageObservation;
  readonly academicSnapshotsUnchanged: boolean;
  readonly privateLeaks: number;
}

export function assertCodingPrivateProjection(value: readonly CodingPrivateProjectionEvidence[]): void {
  const failure = () => new TypeError('Private projection requires complete, leak-free scoped browser/API observations.');
  if (!Array.isArray(value) || value.length !== 10) throw failure();
  // Array.isArray narrows a readonly array to any[]; the guard keeps its runtime check and the rows keep their type.
  const rows: readonly CodingPrivateProjectionEvidence[] = value;
  const count = (input: number) => Number.isSafeInteger(input) && input >= 0;
  for (const family of ['function', 'standard-io']) for (const stage of CODING_PRIVATE_PROJECTION_STAGES) {
    const matches = rows.filter(row => row?.family === family && row.stage === stage);
    if (matches.length !== 1) throw failure();
    const row = matches[0];
    const storage = row.storage;
    const expectedDrafts = stage === 'delivery' || stage === 'after-practice' ? 1 : 0;
    const expectedEdits = stage === 'after-practice' ? 1 : 0;
    if (row.memberSessionVerified !== true || row.sameSubmissionRevision !== true ||
      row.ownerDefinitionStatus !== 200 || row.learnerDefinitionStatus !== 403 ||
      row.publicDefinitionStatus !== 200 || row.runtimeStatus !== 200 ||
      row.publicFileCount !== 1 || row.publicTestCount !== 2 || row.privateTestCount !== 0 || row.referenceSolutionCount !== 0 ||
      row.ownerPrivateCanariesVerified !== true || row.publicProjectionMatched !== true || row.workspaceTabsMatched !== true ||
      row.documentScanned !== true || !count(row.responseReads) || row.responseReads < 1 ||
      row.browserLogObserverActive !== true || !count(row.browserLogRecords) ||
      row.academicSnapshotsUnchanged !== true || row.privateLeaks !== 0 || !storage ||
      !count(storage.localRecords) || storage.localRecords < expectedDrafts || !count(storage.sessionRecords) ||
      storage.ownedWorkspaceRecords !== expectedDrafts || storage.publicWorkspaceFiles !== expectedEdits ||
      storage.workspaceMatchesScope !== true || storage.privateLeaks !== 0) throw failure();
  }
}
