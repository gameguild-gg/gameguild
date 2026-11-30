import type { TestPlan, ToolchainPreset } from 'emception';
import type { WorkspaceOverlayFile } from 'emception/testing';

export interface OfficialExecutionPlan {
  readonly plan: TestPlan;
  readonly overlay: readonly (WorkspaceOverlayFile & { readonly content: string })[];
}

export interface OfficialWorkspaceBuild {
  readonly toolchain: ToolchainPreset;
  readonly output: '/home/user/main.wasm';
}
