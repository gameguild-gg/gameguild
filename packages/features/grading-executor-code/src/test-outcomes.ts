import type { TestCase, ToolResult } from 'emception';
import { parseDoctestConsole } from 'emception/testing';
import type { CodeTestOutcome } from './contracts';

/** Uses structured tool evidence, never compiler diagnostics or exception text. */
export function classifyCodeTestOutcome(test: TestCase, result: ToolResult, passed: boolean): CodeTestOutcome {
  if (result.timedOut || !Number.isSafeInteger(result.exitCode)) throw new Error('Incomplete Code execution evidence.');
  if (result.phase === 'compile' || result.phase === 'link') {
    if (passed || result.exitCode === 0) throw new Error('Inconsistent Code build evidence.');
    return result.phase === 'compile' ? 'compile-error' : 'link-error';
  }
  if (result.phase !== 'run') throw new Error('Missing Code execution phase.');
  if (test.kind === 'doctest') {
    const parsed = parseDoctestConsole(result.stdout);
    if (parsed.status === 'crash') return 'runtime-error';
    if (passed && (parsed.status !== 'success' || result.exitCode !== 0)) throw new Error('Inconsistent Code function evidence.');
  } else if (test.kind === 'stdio') {
    if (result.exitCode !== 0 && result.exitCode !== test.expectedExit) return 'runtime-error';
  } else {
    throw new Error('Unsupported official Code test kind.');
  }
  return passed ? 'passed' : 'wrong-answer';
}
