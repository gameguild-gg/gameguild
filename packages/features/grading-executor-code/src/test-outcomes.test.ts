import type { TestCase, ToolResult } from 'emception';
import { describe, expect, it } from 'vitest';
import { classifyCodeTestOutcome } from './test-outcomes';

const stdio: TestCase = { kind: 'stdio', expectedStdout: '5\n', expectedExit: 0 };
const functional: TestCase = { kind: 'doctest', sourceFiles: ['/tmp/owned-harness.cpp'] };
const success = '[doctest] test cases: 1 | 1 passed | 0 failed | 0 skipped\n[doctest] assertions: 1 | 1 passed | 0 failed |\n[doctest] Status: SUCCESS!\n';
const failure = '[doctest] test cases: 1 | 0 passed | 1 failed | 0 skipped\n[doctest] assertions: 1 | 0 passed | 1 failed |\n[doctest] Status: FAILURE!\n';
const result: ToolResult = { phase: 'run', exitCode: 0, timedOut: false, durationMs: 1, stdout: '5\n', stderr: '' };

describe.each([{ family: 'function', test: functional }, { family: 'standard-io', test: stdio }])('$family official categories', ({ test }) => {
  it.each(['compile', 'link'] as const)('retains %s failure without copying private diagnostics', (phase) => {
    expect(classifyCodeTestOutcome(test, { ...result, phase, exitCode: 1, stderr: 'PRIVATE-CANARY' }, false)).toBe(`${phase}-error`);
  });

  it('keeps a wrong answer distinct from a runtime failure', () => {
    const wrong = test.kind === 'doctest' ? { ...result, exitCode: 1, stdout: failure } : { ...result, stdout: '0\n' };
    expect(classifyCodeTestOutcome(test, wrong, false)).toBe('wrong-answer');
    expect(classifyCodeTestOutcome(test, { ...result, exitCode: 1, stdout: '' }, false)).toBe('runtime-error');
    const correct = { ...result, stdout: test.kind === 'doctest' ? success : '5\n' };
    expect(classifyCodeTestOutcome(test, correct, true)).toBe('passed');
  });

  it.each([
    { ...result, phase: undefined }, { ...result, timedOut: true },
    { ...result, exitCode: Number.NaN }, { ...result, phase: 'compile' as const, exitCode: 0 },
  ])('refuses missing or unavailable evidence rather than inventing a student category %#', (incomplete) => {
    expect(() => classifyCodeTestOutcome(test, incomplete, false)).toThrow();
  });

  it('rejects a passing build-failure report', () => {
    expect(() => classifyCodeTestOutcome(test, { ...result, phase: 'compile', exitCode: 1 }, true)).toThrow('Inconsistent');
  });
});

it('preserves an explicitly expected nonzero exit and still distinguishes output mismatch', () => {
  const test: TestCase = { kind: 'stdio', expectedStdout: '', expectedExit: 7 };
  expect(classifyCodeTestOutcome(test, { ...result, exitCode: 7, stdout: '' }, true)).toBe('passed');
  expect(classifyCodeTestOutcome(test, { ...result, exitCode: 7, stdout: 'wrong' }, false)).toBe('wrong-answer');
});

it('does not turn missing function protocol into a pass', () => {
  expect(classifyCodeTestOutcome(functional, { ...result, stdout: '' }, true)).toBe('runtime-error');
  expect(() => classifyCodeTestOutcome(functional, { ...result, stdout: failure, exitCode: 1 }, true)).toThrow('Inconsistent');
});
