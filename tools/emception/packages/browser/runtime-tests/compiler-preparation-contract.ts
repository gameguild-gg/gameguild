import type { FSManifest } from '@gameguild/emception-browser';
import type { CompilerOwnerDependencies } from './compiler-owner-contract.ts';

export const COMPILER_PREPARATIONS = ['archives', 'clang-info'] as const;
export type CompilerPreparation = typeof COMPILER_PREPARATIONS[number];
export const FRONTEND_BUNDLES = ['clang', 'clang-headers', 'usr-include', 'sdl3', 'cache-core', 'imgui'] as const;

export interface CompilerBundleTarget {
  readonly bundle: string;
  readonly url: string;
  readonly path: string;
  readonly byteLength: number;
  readonly sha256: string;
}

export type SelectCompilerBundleTargets = (manifest: FSManifest) => readonly CompilerBundleTarget[];

export interface CompilerPreparationResult {
  readonly owner: CompilerPreparation;
  readonly bootMs: number;
  readonly operationMs: number;
  readonly files: readonly CompilerBundleTarget[];
  readonly command?: { readonly tool: 'clang'; readonly argv: readonly ['--version'] };
  readonly version?: string;
}

export interface CompilerPreparationProbe {
  prepare(owner: CompilerPreparation): Promise<CompilerPreparationResult>;
  dispose(): void;
}

export interface CompilerPreparationDependencies extends Pick<CompilerOwnerDependencies, 'create' | 'preset'> {
  readonly targets: readonly CompilerBundleTarget[];
}

export type CreateCompilerPreparationProbe = (dependencies: CompilerPreparationDependencies) => CompilerPreparationProbe;
