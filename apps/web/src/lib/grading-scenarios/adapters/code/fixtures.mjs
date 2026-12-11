// @ts-check
import { randomUUID } from 'node:crypto';
import { CODING_TOOLCHAIN } from '@game-guild/coding/contracts';

export const CORE_SOURCE_PATH = '/home/user/main.cpp';

/** @param {'function' | 'standard-io'} family @param {boolean} correct */
export function coreCodingSolution(family, correct) {
  return family === 'function'
    ? `int add(int left, int right) { return ${correct ? 'left + right' : '999'}; }\n`
    : `#include <cstdio>\nint main() {\n  int left = 0, right = 0;\n  if (std::scanf("%d %d", &left, &right) != 2) return 1;\n  std::printf("%d\\n", ${correct ? 'left + right' : '999'});\n  return 0;\n}\n`;
}

/**
 * One private fixture owner for the web lab and the real-host oracle.
 * @param {'function' | 'standard-io'} family
 * @param {string} secret
 * @returns {import('../../../coding-assignment/types').CodingAssignmentContent}
 */
export function createCoreCodingDefinition(family, secret) {
  const fileId = randomUUID();
  /** @param {string} name @param {number} left @param {number} right @param {number} expected @returns {import('../../../coding-assignment/types').Test} */
  function test(name, left, right, expected) {
    return family === 'function'
      ? { kind: 'functional', Id: randomUUID(), Name: name, Weight: 1,
          Function: { FunctionName: 'add', Parameters: [{ Name: 'left', Type: 'integer' }, { Name: 'right', Type: 'integer' }], ReturnType: { Type: 'integer' } },
          Cases: [{ Id: randomUUID(), Inputs: [{ Type: 'integer', Content: left }, { Type: 'integer', Content: right }], Expected: { Type: 'integer', Content: expected } }] }
      : { kind: 'standard', Id: randomUUID(), Name: name, Weight: 1, Stdin: `${left} ${right}\n`, Stdout: `${expected}\n`, ExitCode: 0 };
  }
  return {
    Type: 'coding-assignment', Version: 1, ExerciseType: family,
    Problem: { Statement: family === 'function' ? 'Return the sum of two integers.' : 'Read two integers and print their sum.',
      Examples: [{ Id: 'sum', Input: '2 3', Output: '5', Explanation: 'Two plus three is five.' }], Constraints: ['Both integers are between -100 and 100.'] },
    Environment: { Language: 'cpp', Runtime: 'wasi', Tools: 'clang', LibBundle: null, AllowStudentCreateFiles: false },
    Execution: {
      Limits: { TimeLimitMs: 5000, OutputLimitBytes: 1_048_576, MaxFileCount: 10 },
      EntryPoint: { Path: CORE_SOURCE_PATH, ...(family === 'function' ? { Symbol: 'add' } : {}) },
      Toolchain: { Key: 'cpp-emception', Version: CODING_TOOLCHAIN.version, RuntimeAbi: CODING_TOOLCHAIN.runtimeAbi, ArtifactDigest: CODING_TOOLCHAIN.artifactDigest },
    },
    Data: { Files: {
      [CORE_SOURCE_PATH]: { Id: fileId, Content: coreCodingSolution(family, false), Encoding: 'text', Visibility: 'Public', Modifiable: true },
      '/home/user/teacher-notes.txt': { Id: randomUUID(), Content: secret, Encoding: 'text', Visibility: 'Private', Modifiable: false },
    } },
    Tests: { Public: [test('Positive sum', 2, 3, 5), test('Zero sum', 0, 0, 0)], Private: [test(secret, -7, 2, -5)] },
    ValidationSolutions: [{ Id: randomUUID(), Name: secret, Role: 'reference', Files: [{ FileId: fileId, Path: CORE_SOURCE_PATH, Content: `// ${secret}-reference\n${coreCodingSolution(family, true)}` }] }],
    Grading: { MaxScore: 100 },
  };
}
