export const CODING_RESULT_RECOVERY_FAULTS = ['editor-module', 'runtime-manifest'] as const;

export interface CodingResultRecoveryEvidence {
  readonly family: 'function' | 'standard-io';
  readonly fault: (typeof CODING_RESULT_RECOVERY_FAULTS)[number];
  readonly theme: 'light' | 'dark';
  readonly failureContrast: number;
  readonly themePersistedAfterReload: boolean;
  readonly transport: 'network-aborted';
  readonly requestsFailed: number;
  readonly memberSessionVerified: boolean;
  readonly releasedResultVisible: boolean;
  readonly frozenSourceReadOnly: boolean;
  readonly submitDisabled: boolean;
  readonly explicitFailureVisible: boolean;
  readonly academicSnapshotsUnchanged: boolean;
  readonly academicWrites: number;
  readonly noFabricatedLocalResult: boolean;
  readonly reloadRestoresEditorAndResult: boolean;
  readonly runtimeWorkersDrained: boolean;
}

function isReadonlyArray(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

export function assertCodingResultRecovery(evidence: readonly CodingResultRecoveryEvidence[]): void {
  if (!isReadonlyArray(evidence) || evidence.length !== 8)
    throw new TypeError('Released result recovery needs both families and actual client transport failures.');
  for (const family of ['function', 'standard-io'] as const) for (const fault of CODING_RESULT_RECOVERY_FAULTS) for (const theme of ['light', 'dark'] as const) {
    const rows = evidence.filter(row => row.family === family && row.fault === fault && row.theme === theme);
    const row = rows[0];
    const requestsFailed = fault === 'editor-module' ? 2 : 1;
    if (rows.length !== 1 || !row || !Number.isFinite(row.failureContrast) || row.failureContrast < 4.5 || row.failureContrast > 21 ||
        row.themePersistedAfterReload !== true || row.transport !== 'network-aborted' || row.requestsFailed !== requestsFailed ||
        row.memberSessionVerified !== true || row.releasedResultVisible !== true || row.frozenSourceReadOnly !== true ||
        row.submitDisabled !== true || row.explicitFailureVisible !== true || row.academicSnapshotsUnchanged !== true ||
        row.academicWrites !== 0 || row.noFabricatedLocalResult !== true || row.reloadRestoresEditorAndResult !== true ||
        row.runtimeWorkersDrained !== true) {
      throw new TypeError('Released result recovery lost its actual fault, frozen work, visible result or unchanged academic state.');
    }
  }
}

/** Select one actual local Turbopack Monaco API resource, never another module. */
export function selectCodingMonacoTransport(webBaseUrl: string, resources: readonly string[]): string {
  const origin = new URL(webBaseUrl).origin;
  const matches = [...new Set(resources)].filter(resource => {
    const url = new URL(resource);
    return url.origin === origin && !url.username && !url.password && !url.search && !url.hash &&
      /^\/_next\/static\/chunks\/[^/]*monaco-editor_esm_vs_editor_editor_api_[\w.-]+\.js$/.test(url.pathname);
  });
  if (matches.length !== 1) throw new TypeError('The actual local Monaco transport is absent or ambiguous.');
  return matches[0];
}
