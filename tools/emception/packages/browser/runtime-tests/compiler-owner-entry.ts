import { createEmception, TOOLCHAIN_PRESETS } from '@gameguild/emception-browser';
import { ToolchainPreset } from 'emception';
import { createCompilerOwnerProbe } from './compiler-owner-probe.ts';
import { RESOURCE_ISOLATION_SOURCE } from './resource-isolation-entry.ts';

const preset = TOOLCHAIN_PRESETS[ToolchainPreset.SDL_CPP];
if (!('compileTool' in preset)) throw new Error('Public SDL preset is not a native toolchain');

export const compilerOwnerProbe = createCompilerOwnerProbe({ create: createEmception, preset, source: RESOURCE_ISOLATION_SOURCE });
