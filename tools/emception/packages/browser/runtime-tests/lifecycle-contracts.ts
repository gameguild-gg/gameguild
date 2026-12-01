import type { ToolResult } from 'emception';

export const LIFECYCLE_LIMITS = {
  cycles: 5,
  preparationMs: 120_000,
  programMs: 5_000,
  cleanupMs: 5_000,
  rssGrowthBytes: 128 * 1024 ** 2,
  pageHeapGrowthBytes: 8 * 1024 ** 2,
} as const;

export interface NativeCycleObservation {
  cycle: number;
  session: number;
  phases: string[];
  starts: number;
  wasmHash: string;
  result: ToolResult;
}

export interface LifecycleResources {
  rssBytes: number;
  pageHeapBytes: number;
  documents: number;
  nodes: number;
  listeners: number;
  workers: number[];
}

export type NativeRunOutcome =
  | { kind: 'result'; result: ToolResult }
  | { kind: 'error'; error: { name: string; message: string } };

export interface NativeInputState {
  stdout: string;
  stderr: string;
  starts: number;
  reads: number;
}

export interface NativeLifecycleSession {
  compile(cycle: number): Promise<NativeCycleObservation>;
  startInput(): void;
  inputState(): NativeInputState;
  finishInput(byte: number | null): void;
  outcome(): Promise<NativeRunOutcome>;
  dispose(): void;
}

export interface NativeCycleSample {
  native: NativeCycleObservation;
  resources: LifecycleResources;
}

export interface NativeHostControl {
  unloaded: LifecycleResources;
  automated: LifecycleResources;
  imported: LifecycleResources;
  cdnRequests: number;
}
