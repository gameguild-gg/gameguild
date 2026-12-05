import type { CodingAssessmentTest } from '@game-guild/coding/assessment-wire';
import type { CodeTestOutcome, CodeWorkerRequest } from '../src/contracts';

export interface ExtractionCase {
  readonly id: string;
  readonly request: CodeWorkerRequest;
  readonly outcomes: readonly CodeTestOutcome[];
}

const toolchain: CodeWorkerRequest['toolchain'] = {
  artifactVersion: '4.5.2', runtimeAbi: 'emception-browser-v1',
  toolchainLockHash: '405e9f1fdd936ba31e11247fa1f901eaee24c4fcf641e343505df75c3d539b37',
};

function request(language: 'c' | 'cpp', content: string, tests: readonly CodingAssessmentTest[], extra: Record<string, string> = {}): CodeWorkerRequest {
  const path = `main.${language === 'c' ? 'c' : 'cpp'}`;
  return {
    schemaVersion: 1, toolchain, files: {},
    definition: {
      Type: 'coding-assignment', Version: 1,
      Environment: { Language: language, Runtime: 'wasi', Tools: 'clang', AllowStudentCreateFiles: true },
      Execution: {
        Limits: { TimeLimitMs: 5000, OutputLimitBytes: 2_000_000, MaxFileCount: 5 },
        EntryPoint: { Path: path },
        Toolchain: { Key: `${language}-emception`, Version: toolchain.artifactVersion,
          RuntimeAbi: toolchain.runtimeAbi, ArtifactDigest: `sha256:${toolchain.toolchainLockHash}` },
      },
      Data: { Files: Object.fromEntries(Object.entries({ [path]: content, ...extra })
        .map(([name, source]) => [name, { Content: source, Encoding: 'text', Visibility: 'Public', Modifiable: true }])) },
      Tests: { Public: tests.slice(0, 1), Private: tests.slice(1) },
      Grading: {},
    },
  };
}

const stdio: readonly CodingAssessmentTest[] = [
  { kind: 'standard', Name: 'public', Stdin: '4\n', Stdout: '8\n', ExitCode: 0 },
  { kind: 'standard', Name: 'private', Stdin: '-3\n', Stdout: '-6\n', ExitCode: 0 },
];
const functionTests: readonly CodingAssessmentTest[] = [4, 0].map(value => ({
  kind: 'functional',
  Function: { FunctionName: 'twice', Parameters: [{ Name: 'x', Type: 'integer' }], ReturnType: { Type: 'integer' } },
  Cases: [{ Inputs: [{ Type: 'integer', Content: value }], Expected: { Type: 'integer', Content: value * 2 } }],
}));

/** Frozen in EMC00: do not invert a failure or select cases after observing it. */
export const extractionCases: readonly ExtractionCase[] = [
  { id: 'EMC-EX-STDIO-CORRECT', outcomes: ['passed', 'passed'],
    request: request('cpp', '#include <stdio.h>\nint main(){int x=0;scanf("%d",&x);printf("%d\\n",x*2);return 0;}', stdio) },
  { id: 'EMC-EX-STDIO-WRONG', outcomes: ['wrong-answer', 'wrong-answer'],
    request: request('cpp', '#include <stdio.h>\nint main(){int x=0;scanf("%d",&x);printf("0\\n");return 0;}', stdio) },
  { id: 'EMC-EX-COMPILE-FAILURE', outcomes: ['compile-error', 'compile-error'], request: request('cpp', 'int main( invalid syntax', stdio) },
  { id: 'EMC-EX-LINK-FAILURE', outcomes: ['link-error', 'link-error'],
    request: request('cpp', 'int main(){return 0;}', stdio, { 'duplicate.cpp': 'int main(){return 0;}' }) },
  { id: 'EMC-EX-EMPTY-OUTPUT', outcomes: ['passed'], request: request('cpp', 'int main(){return 0;}',
    [{ kind: 'standard', Stdout: '', ExitCode: 0 }]) },
  { id: 'EMC-EX-NONZERO-EXIT', outcomes: ['passed'], request: request('cpp', 'int main(){return 7;}',
    [{ kind: 'standard', Stdout: '', ExitCode: 7 }]) },
  ...(['c', 'cpp'] as const).flatMap((language): ExtractionCase[] => [
    { id: `EMC-EX-FUNCTION-${language.toUpperCase()}-CORRECT`, outcomes: ['passed', 'passed'],
      request: request(language, 'int twice(int x){return x*2;}', functionTests) },
    { id: `EMC-EX-FUNCTION-${language.toUpperCase()}-WRONG`, outcomes: ['wrong-answer', 'passed'],
      request: request(language, 'int twice(int x){(void)x;return 0;}', functionTests) },
    { id: `EMC-EX-FUNCTION-${language.toUpperCase()}-MISSING`, outcomes: language === 'c' ? ['wrong-answer', 'wrong-answer'] : ['runtime-error', 'runtime-error'],
      request: request(language, 'int other(){return 0;}', functionTests) },
  ]),
];
