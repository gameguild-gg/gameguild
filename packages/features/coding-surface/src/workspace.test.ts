import { PRESETS } from 'emception/workspace-presets';
import { describe, expect, it } from 'vitest';
import { CODING_WORKSPACE_SAMPLES, createCodingWorkspaceConfig, type CodingWorkspaceLanguage } from './workspace';

const languages = [
  ['cpp', 'cpp-terminal'], ['c', 'c-terminal'], ['sdl-cpp', 'cpp-sdl3'],
  ['raylib-cpp', 'cpp-raylib'], ['allegro-cpp', 'cpp-allegro'],
] as const satisfies ReadonlyArray<readonly [CodingWorkspaceLanguage, string]>;

describe('public core workspace presets', () => {
  it.each(languages)('preserves the %s preset content and independent sample files', (language, presetId) => {
    const preset = PRESETS[presetId];
    const sample = CODING_WORKSPACE_SAMPLES[language].workspaceConfig;
    expect(sample).toEqual(preset);
    expect(sample).not.toBe(preset);
    expect(sample.files).not.toBe(preset.files);
  });

  it.each(languages)('preserves compile/run settings and owns %s exercise files', (language, presetId) => {
    const preset = PRESETS[presetId];
    const files = { 'main.cpp': { encoding: 'text' as const, content: '// exercise starter' } };
    const config = createCodingWorkspaceConfig(language, files);
    expect(config.compile).toEqual(preset.compile);
    expect(config.run).toEqual(preset.run);
    expect(config.features).toEqual(preset.features);
    config.files['main.cpp'].content = '// learner edit';
    expect(files['main.cpp'].content).toBe('// exercise starter');
    expect(config.compile).not.toBe(preset.compile);
    expect(config.run).not.toBe(preset.run);
    expect(config.features).not.toBe(preset.features);
  });
});
