import { createEmception, TOOLCHAIN_PRESETS } from '@gameguild/emception-browser';
import { ToolchainPreset } from 'emception';
import type { CompilerBundleTarget, CompilerPreparationProbe } from './compiler-preparation-contract.ts';
import { createCompilerPreparationProbe } from './compiler-preparation-probe.ts';
import { RESOURCE_ISOLATION_SOURCE } from './resource-isolation-entry.ts';

export function createPreparationProbe(targets: readonly CompilerBundleTarget[]): CompilerPreparationProbe {
  const preset = TOOLCHAIN_PRESETS[ToolchainPreset.SDL_CPP];
  if (!('compileTool' in preset)) throw new Error('Public SDL preset is not a native toolchain');
  return createCompilerPreparationProbe({ create: createEmception, preset, targets, source: RESOURCE_ISOLATION_SOURCE });
}
