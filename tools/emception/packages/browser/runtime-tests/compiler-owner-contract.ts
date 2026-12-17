import type { BrowserEmceptionAPI, CreateEmceptionOptions, NativePreset } from '@gameguild/emception-browser';

export const COMPILER_OWNERS = ['boot', 'frontend', 'linker'] as const;
export type CompilerOwner = typeof COMPILER_OWNERS[number];

export interface CompilerObjectTransfer {
  readonly base64: string;
  readonly byteLength: number;
  readonly sha256: string;
}

export interface CompilerOwnerResult {
  readonly owner: CompilerOwner;
  readonly bootMs: number;
  readonly operationMs: number;
  readonly command?: { readonly tool: string; readonly argv: readonly string[] };
  readonly output?: { readonly byteLength: number; readonly sha256: string };
}

export interface CompilerOwnerProbe {
  prepare(owner: CompilerOwner, object?: CompilerObjectTransfer): Promise<CompilerOwnerResult>;
  exportObject(): CompilerObjectTransfer;
  dispose(): void;
}

export interface CompilerOwnerDependencies {
  readonly create: (options: CreateEmceptionOptions) => Promise<Pick<BrowserEmceptionAPI, 'run' | 'workspace' | 'dispose'>>;
  readonly preset: NativePreset;
  readonly source: string;
}

export type CreateCompilerOwnerProbe = (dependencies: CompilerOwnerDependencies) => CompilerOwnerProbe;
