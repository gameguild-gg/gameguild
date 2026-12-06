import { describe, expect, expectTypeOf, it } from 'vitest';
import type { CodingAssessmentDefinition } from '@game-guild/coding/assessment-wire';
import { codingContractFixture } from '@game-guild/coding/testing';
import type { CodeBudgetedOperation } from '../execution-budget';
import { parseCodingLearnerDelivery, projectCodingDefinitionForLearner } from '@game-guild/coding';
import {
  codeWorkerEnvelopeSchema,
  codeWorkerEvaluationSchema,
  codeWorkerFailureSchema,
  codeWorkerReceiptSchema,
  codeWorkerToolchainSchema,
  parseCodeWorkerReceipt,
  type CodeWorkerDefinition,
  type CodeWorkerRequest,
} from './contracts';

const toolchain = {
  artifactVersion: '4.5.2',
  runtimeAbi: 'emception-browser-v1',
  toolchainLockHash: '405e9f1fdd936ba31e11247fa1f901eaee24c4fcf641e343505df75c3d539b37',
} as const;
const request: CodeWorkerRequest = {
  schemaVersion: 1,
  definition: {
    Type: 'coding-assignment', Version: 1,
    Environment: { Language: 'cpp', Tools: 'clang', Runtime: 'wasi' },
    Execution: { EntryPoint: { Path: 'main.cpp' } },
    Data: { Files: { 'main.cpp': { Content: 'int main(){}', Visibility: 'Public', Encoding: 'text' } } },
    Tests: {
      Public: [{ kind: 'standard', Stdin: '2 3', Stdout: '5\n', Weight: 1 }],
      Private: [{ kind: 'standard', Stdin: '-2 -3', Stdout: '-5\n', Weight: 1 }],
    },
    Grading: { MaxScore: 100 },
  },
  files: { 'main.cpp': { content: 'int main(){}', encoding: 'text' } },
  toolchain,
};
const receipt = { schemaVersion: 1, requestHash: 'a'.repeat(64), manifestHash: 'b'.repeat(64), outcomes: ['passed', 'wrong-answer'] };
const expected = { requestHash: 'a'.repeat(64), testCount: 2 };

describe('existing worker protocol', () => {
  it('separates streamed output, execution phases and actual program entry in the consumer port', () => {
    type Observers = Parameters<CodeBudgetedOperation['execute']>;
    expectTypeOf<Observers>().toEqualTypeOf<[
      (chunk: Uint8Array) => void,
      (phase: 'compile' | 'link' | 'run') => void,
      () => void,
    ]>();
  });

  it('keeps the existing pure DTO, schema and submitted-file contracts', () => {
    expectTypeOf<CodeWorkerDefinition>().toExtend<CodingAssessmentDefinition>();
    expectTypeOf<CodeWorkerRequest['schemaVersion']>().toEqualTypeOf<1>();
    expectTypeOf<CodeWorkerRequest['files'][string]['encoding']>().toEqualTypeOf<'text'>();
    expect(codeWorkerEnvelopeSchema.parse(request)).toEqual(request);
  });

  it('preserves private execution input and optional metadata without claiming to validate the definition', () => {
    const input = { ...request, definition: { ...request.definition, Problem: { Statement: 'statement' }, ValidationSolutions: null } };
    expect(codeWorkerEnvelopeSchema.parse(input)).toEqual(input);
    const incompleteDefinition = { ...request, definition: { Type: 'coding-assignment', Version: 1 } };
    expect(codeWorkerEnvelopeSchema.safeParse(incompleteDefinition).success).toBe(true);
  });

  it.each([
    { schemaVersion: 2 }, { toolchain: { ...toolchain, artifactVersion: '999' } },
    { toolchain: { ...toolchain, runtimeAbi: 'unknown' } },
    { toolchain: { ...toolchain, toolchainLockHash: 'c'.repeat(64) } },
    { files: { 'main.cpp': { content: 'x', encoding: 'base64' } } },
    { files: { 'main.cpp': { content: 'x', encoding: 'text', grade: 100 } } },
    { scriptPath: '/tmp/worker.mjs' }, { runtimeDirectory: '/tmp/runtime' },
    { definition: null }, { definition: { Type: 'quiz', Version: 1 } },
  ])('rejects a malformed or extended transport envelope %#', (patch) => {
    expect(codeWorkerEnvelopeSchema.safeParse({ ...request, ...patch }).success).toBe(false);
  });

  it('matches only the current official binding and rejects authority by extra metadata', () => {
    expect(codeWorkerToolchainSchema.parse(toolchain)).toEqual(toolchain);
    for (const artifactVersion of ['4.4.0', '4.4.1', '4.5.0', '4.5.1']) {
      expect(codeWorkerToolchainSchema.safeParse({ ...toolchain, artifactVersion }).success).toBe(false);
    }
    expect(codeWorkerToolchainSchema.safeParse({ ...toolchain, allowUnknown: true }).success).toBe(false);
  });

  it('retains categorical student outcomes and verifies the exact request/count', () => {
    expect(parseCodeWorkerReceipt(receipt, expected)).toEqual(receipt);
    expect(() => parseCodeWorkerReceipt(receipt, { ...expected, requestHash: 'c'.repeat(64) })).toThrow('Invalid Code worker receipt.');
    expect(() => parseCodeWorkerReceipt(receipt, { ...expected, testCount: 1 })).toThrow();
  });

  it.each(['passed', 'wrong-answer', 'compile-error', 'link-error', 'runtime-error'])('accepts the explicit %s student category without diagnostics or scores', (outcome) => {
    const categorized = { ...receipt, outcomes: [outcome, outcome] };
    expect(parseCodeWorkerReceipt(categorized, expected)).toEqual(categorized);
  });

  it.each([
    { schemaVersion: 2 }, { requestHash: 'x' }, { requestHash: 'A'.repeat(64) },
    { manifestHash: 'bad' }, { manifestHash: '' }, { outcomes: [] },
    { outcomes: Array.from({ length: 101 }, () => 'passed') }, { outcomes: [true, false] },
    { outcomes: ['cancelled', 'passed'] }, { outcomes: ['worker-unavailable', 'passed'] },
    { outcomes: ['infrastructure-error', 'passed'] }, { outcomes: ['unknown', 'passed'] },
    { outcomes: undefined, passed: [true, false] }, { passed: [true, false] },
    { score: 100 }, { feedback: 'PRIVATE-CANARY' }, { privateTests: ['PRIVATE-CANARY'] },
  ])('rejects altered, incomplete or extended receipts %#', (patch) => {
    const input = { ...receipt, ...patch };
    expect(codeWorkerReceiptSchema.safeParse(input).success).toBe(false);
    expect(() => parseCodeWorkerReceipt(input, expected)).toThrow('Invalid Code worker receipt.');
    try { parseCodeWorkerReceipt(input, expected); }
    catch (error) { expect(String(error)).not.toContain('PRIVATE-CANARY'); }
  });

  it.each([0, -1, 0.5, 101, Number.NaN, Number.POSITIVE_INFINITY])('rejects invalid expected count %s', (testCount) => {
    expect(() => parseCodeWorkerReceipt(receipt, { ...expected, testCount })).toThrow();
  });

  it('preserves the sanitized backend diagnostic vocabulary', () => {
    for (const [phase, kind] of [
      ['input', 'invalid-request'], ['artifact verification', 'artifact-binding-failed'],
      ['runtime server', 'runtime-server-failed'], ['browser startup', 'browser-startup-failed'],
      ['browser startup', 'browser-sandbox-unavailable'], ['WebAssembly evaluation', 'execution-failed'],
      ['unavailable', 'unknown'],
    ]) {
      expect(codeWorkerFailureSchema.safeParse({ schemaVersion: 1, phase, kind }).success).toBe(true);
    }
    for (const input of [
      { schemaVersion: 1, phase: 'input', kind: 'execution-failed' },
      { schemaVersion: 1, phase: 'unknown', kind: 'unknown' },
      { schemaVersion: 1, phase: 'input', kind: 'invalid-request', message: 'PRIVATE-CANARY' },
    ]) expect(codeWorkerFailureSchema.safeParse(input).success).toBe(false);
  });

  it('distinguishes owned budgets without accepting arbitrary failure details or student outcomes', () => {
    for (const kind of ['runtime-budget-exceeded', 'preparation-budget-exceeded', 'output-budget-exceeded']) {
      const diagnostic = { schemaVersion: 1, phase: 'WebAssembly evaluation', kind };
      expect(codeWorkerFailureSchema.safeParse(diagnostic).success).toBe(true);
      expect(codeWorkerFailureSchema.safeParse({ ...diagnostic, message: 'PRIVATE-CANARY' }).success).toBe(false);
      expect(codeWorkerFailureSchema.safeParse({ ...diagnostic, phase: 'browser startup' }).success).toBe(false);
      expect(codeWorkerReceiptSchema.safeParse({ ...receipt, outcomes: [kind, kind] }).success).toBe(false);
    }
  });

  it('keeps browser budget failures separate from completed outcomes with a strict closed shape', () => {
    expect(codeWorkerEvaluationSchema.parse({ state: 'completed', outcomes: receipt.outcomes })).toEqual({ state: 'completed', outcomes: receipt.outcomes });
    for (const budget of ['runtime', 'preparation', 'output']) {
      expect(codeWorkerEvaluationSchema.parse({ state: 'budget-exceeded', budget })).toEqual({ state: 'budget-exceeded', budget });
    }
    for (const value of [
      { state: 'completed', outcomes: [] }, { state: 'completed', outcomes: ['timeout'] },
      { state: 'budget-exceeded', budget: 'unknown' }, { state: 'budget-exceeded', budget: 'runtime', outcomes: ['wrong-answer'] },
      { state: 'budget-exceeded', budget: 'runtime', message: 'PRIVATE-CANARY' },
      { state: 'completed', outcomes: receipt.outcomes, budget: 'runtime' },
    ]) expect(codeWorkerEvaluationSchema.safeParse(value).success).toBe(false);
  });

  it('keeps the technical transport out of learner projection', () => {
    const delivery = projectCodingDefinitionForLearner(codingContractFixture.functionAuthoring);
    expect('tests' in delivery).toBe(false);
    expect('validationSolutions' in delivery).toBe(false);
    expect(delivery.publicTests.map(test => test.id)).toEqual(['function-public']);
    expect(() => parseCodingLearnerDelivery({ ...delivery, officialReceipt: receipt })).toThrow();
    expect(() => parseCodingLearnerDelivery({ ...delivery, privateTests: request.definition.Tests.Private })).toThrow();
  });
});
