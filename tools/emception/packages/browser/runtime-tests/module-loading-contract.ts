import type { ToolResult } from 'emception';

export type ModuleLoadingCaseId = 'success' | 'exit' | 'throw' | 'syntax' | 'missing' | 'repeat-1' | 'repeat-2';

export interface ModuleLoadingObservation {
  readonly id: ModuleLoadingCaseId;
  readonly result: Pick<ToolResult, 'exitCode' | 'stdout' | 'stderr'>;
  readonly stdout: string;
  readonly stderr: string;
  readonly createdUrls: number;
  readonly revokedUrls: number;
  readonly remainingUrls: readonly string[];
  readonly globalsRestored: boolean;
}

export type ModuleLoadingWorkerMessage =
  | { readonly ok: true; readonly observations: readonly ModuleLoadingObservation[] }
  | { readonly ok: false; readonly message: string };
