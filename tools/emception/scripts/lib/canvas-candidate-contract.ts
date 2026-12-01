import type { FSManifest } from '@gameguild/emception-browser';

export type CandidateManifest = Extract<FSManifest, { schemaVersion: 2 }>;

/** Same-lock local candidate: reuse verified bundles and rebuild selected files. */
export interface CanvasToolchainCandidateOptions {
  readonly baseDirectory: string;
  readonly outputDirectory: string;
  readonly buildRoot: string;
  readonly recipeName: string;
  readonly replacements: Readonly<Record<string, string>>;
  readonly sourceFiles: readonly string[];
}

export interface CanvasToolchainCandidate {
  readonly directory: string;
  readonly manifest: CandidateManifest;
  readonly manifestHash: string;
  readonly parentManifestHash: string;
  readonly buildReceiptHash: string;
}

export type CreateCanvasToolchainCandidate = (options: CanvasToolchainCandidateOptions) => Promise<CanvasToolchainCandidate>;
export type VerifyCanvasToolchainCandidate = (directory: string, parentManifestHash: string) => Promise<CanvasToolchainCandidate>;
