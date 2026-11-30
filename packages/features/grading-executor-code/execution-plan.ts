import type { CodingAssessmentDefinition, CodingAssessmentParameter, CodingAssessmentParameterType } from '@game-guild/coding/assessment-wire';
import { ToolchainPreset, type TestCase } from 'emception';
import { generateDoctestHarness, type FunctionParameter } from 'emception/testing';
import type { OfficialExecutionPlan, OfficialWorkspaceBuild } from './src/execution-contracts';

export type CodingLanguage = 'c' | 'cpp' | 'sdl-cpp' | 'raylib-cpp' | 'allegro-cpp';

export function createOfficialWorkspaceBuild(language: CodingLanguage): OfficialWorkspaceBuild {
  const presets = {
    c: ToolchainPreset.C, cpp: ToolchainPreset.CPP,
    'sdl-cpp': ToolchainPreset.SDL_CPP, 'raylib-cpp': ToolchainPreset.Raylib_CPP, 'allegro-cpp': ToolchainPreset.Allegro_CPP,
  };
  return { toolchain: presets[language], output: '/home/user/main.wasm' };
}

function harnessType(type: CodingAssessmentParameterType): FunctionParameter['type'] {
  switch (type) {
    case 'integer': return 'Integer';
    case 'float': return 'Float';
    case 'boolean': return 'Boolean';
    case 'string': return 'String';
  }
}

function parameter(value: CodingAssessmentParameter | { readonly Type: CodingAssessmentParameterType }): FunctionParameter {
  return { type: harnessType(value.Type), content: 'Content' in value ? value.Content : undefined };
}

function physicalPath(path: string): string {
  if (path === '/user') return '/home/user';
  return path.startsWith('/user/') ? `/home/user/${path.slice('/user/'.length)}` : path;
}

/** Full trusted mapping only. Learner projection and academic scoring have other owners. */
export function buildOfficialExecutionPlan(definition: CodingAssessmentDefinition): OfficialExecutionPlan {
  const overlay: { path: string; content: string }[] = [];
  const tests = [...(definition.Tests.Public ?? []), ...(definition.Tests.Private ?? [])];
  const cases = tests.map((test, index): TestCase => {
    switch (test.kind) {
      case 'standard': return {
        kind: 'stdio', stdin: test.Stdin ?? '', expectedStdout: test.Stdout,
        expectedStderr: test.Stderr ?? undefined, expectedExit: test.ExitCode ?? undefined,
        weight: test.Weight, name: test.Name ?? undefined,
      };
      case 'functional': {
        if (test.Cases.length === 0) throw new Error('FunctionalTestGroup requires at least one case');
        const harness = generateDoctestHarness({
          functionName: test.Function.FunctionName,
          parameters: (test.Function.Parameters ?? []).map(value => ({ ...parameter(value), name: value.Name })),
          returnType: parameter(test.Function.ReturnType),
        }, test.Cases.map(value => ({ Inputs: value.Inputs.map(parameter), Expected: parameter(value.Expected) })),
        { index, name: test.Name ?? undefined });
        const path = `/home/user/${harness.filename}`;
        overlay.push({ path, content: harness.source });
        return { kind: 'doctest', sourceFiles: [path], weight: test.Weight, name: test.Name ?? undefined };
      }
    }
  });
  const sources = Object.entries(definition.Data.Files).filter(([, file]) => (file.Encoding ?? 'text') === 'text')
    .map(([path]) => physicalPath(path));
  for (const [path, file] of Object.entries(definition.Data.Files)) {
    if (file.Visibility === 'Private' && (file.Encoding ?? 'text') === 'text') {
      overlay.push({ path: physicalPath(path), content: file.Content });
    }
  }
  return { plan: { build: { sources }, cases }, overlay };
}
