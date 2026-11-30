import { describe, expect, it } from 'vitest';
import { ToolchainPreset } from 'emception';
import { buildOfficialExecutionPlan, createOfficialWorkspaceBuild } from '../execution-plan';
import { extractionCases } from '../tests/extraction-cases';

function fixture(id: string) {
  const value = extractionCases.find(entry => entry.id === id);
  if (!value) throw new Error(`Missing frozen extraction fixture ${id}`);
  return value.request.definition;
}

describe('official mapper contract', () => {
  it('keeps public/private group order and exact standard expectations', () => {
    const definition = fixture('EMC-EX-STDIO-CORRECT');
    const result = buildOfficialExecutionPlan(definition);
    expect(result.plan.cases).toEqual([
      { kind: 'stdio', stdin: '4\n', expectedStdout: '8\n', expectedStderr: undefined, expectedExit: 0, name: 'public', weight: undefined },
      { kind: 'stdio', stdin: '-3\n', expectedStdout: '-6\n', expectedStderr: undefined, expectedExit: 0, name: 'private', weight: undefined },
    ]);
    expect(result.overlay).toEqual([]);
  });

  it('retains private text overlay and historical path normalization without exposing it as a public plan', () => {
    const definition = fixture('EMC-EX-EMPTY-OUTPUT');
    const result = buildOfficialExecutionPlan({ ...definition, Data: { Files: {
      '/user/private.h': { Content: 'private helper', Visibility: 'Private', Encoding: 'text' },
      '/home/user/main.cpp': { Content: 'int main(){}', Visibility: 'Public', Encoding: 'text' },
      'asset.bin': { Content: 'AA==', Visibility: 'Private', Encoding: 'base64' },
    } } });
    expect(result.plan.build?.sources).toEqual(['/home/user/private.h', '/home/user/main.cpp']);
    expect(result.overlay).toEqual([{ path: '/home/user/private.h', content: 'private helper' }]);
  });

  it('uses the public generic harness for functional groups, with one receipt per group', () => {
    const result = buildOfficialExecutionPlan(fixture('EMC-EX-FUNCTION-CPP-CORRECT'));
    expect(result.plan.cases).toHaveLength(2);
    expect(result.plan.cases.every(item => item.kind === 'doctest')).toBe(true);
    expect(result.overlay).toHaveLength(2);
    expect(new Set(result.overlay.map(file => file.path)).size).toBe(2);
    expect(result.overlay.every(file => file.content.includes('twice('))).toBe(true);
  });

  it('rejects an empty functional group before invoking a runtime', () => {
    const definition = fixture('EMC-EX-FUNCTION-CPP-CORRECT');
    const group = definition.Tests.Public?.[0];
    if (group?.kind !== 'functional') throw new Error('Missing functional fixture.');
    expect(() => buildOfficialExecutionPlan({ ...definition, Tests: { Public: [{ ...group, Cases: [] }] } }))
      .toThrow('FunctionalTestGroup requires at least one case');
  });

  it.each([
    ['c', ToolchainPreset.C], ['cpp', ToolchainPreset.CPP],
    ['sdl-cpp', ToolchainPreset.SDL_CPP], ['raylib-cpp', ToolchainPreset.Raylib_CPP], ['allegro-cpp', ToolchainPreset.Allegro_CPP],
  ] as const)('uses the unchanged public preset/output for %s without a UI workspace', (language, preset) => {
    expect(createOfficialWorkspaceBuild(language)).toEqual({ toolchain: preset, output: '/home/user/main.wasm' });
  });
});
