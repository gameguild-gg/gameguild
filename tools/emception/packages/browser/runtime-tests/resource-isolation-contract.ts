import type { CanvasArtifact, CanvasRuntimeDependencies } from '@gameguild/emception-browser';
import type { CDPSession } from '@playwright/test';

export const RESOURCE_ISOLATION_LIMITS = {
  cycles: 5,
  preparationMs: 120_000,
  cleanupMs: 5_000,
  graphicsMs: 3_000,
  rssGrowthBytes: 128 * 1024 ** 2,
} as const;

export interface WasmMemoryObservation {
  readonly byteLength: number;
  readonly shared: boolean;
}

export type ReadWasmMemories = (connection: Pick<CDPSession, 'send'>) => Promise<readonly WasmMemoryObservation[]>;

export interface IsolationSample {
  readonly cycle: number;
  readonly rssBytes: number;
  readonly workers: number;
  readonly listeners: number;
  readonly cleanupMs: number;
}

export type AssertIsolationPlateau = (samples: readonly IsolationSample[]) => void;

export interface CanvasArtifactMetadata {
  readonly wasmHash: string;
  readonly glueHash: string;
  readonly wasmBytes: number;
  readonly glueBytes: number;
}

export type TransferCanvasArtifact = Omit<CanvasArtifact, 'runtimeGlue' | 'wasm'> & {
  readonly runtimeGlue: string;
  readonly wasm: string;
};

export interface CanvasMemoryObserver {
  readonly dependencies: CanvasRuntimeDependencies;
  read(): readonly WasmMemoryObservation[];
}

export type ObserveCanvasMemory = (dependencies: CanvasRuntimeDependencies) => CanvasMemoryObserver;

export interface ResourceIsolationProbe {
  compile(): Promise<CanvasArtifactMetadata>;
  exportArtifact(): TransferCanvasArtifact;
  releaseCompiler(): void;
  startCanvas(canvas: HTMLCanvasElement): Promise<CanvasArtifactMetadata>;
  stopCanvas(): void;
  memories(): readonly WasmMemoryObservation[];
  output(): { stdout: string; stderr: string };
  pixels(canvas: HTMLCanvasElement): Promise<{ background: readonly number[]; marker: readonly number[] }>;
}
