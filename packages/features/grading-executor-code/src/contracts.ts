import type { CodingAssessmentDefinition } from '@game-guild/coding/assessment-wire';
import { z } from 'zod';

export const CODE_WORKER_SCHEMA_VERSION = 1;
export const CODE_WORKER_MAX_INPUT_BYTES = 12_500_000;
export const CODE_WORKER_MAX_TESTS = 100;

const digest = z.string().regex(/^[a-f0-9]{64}$/);

/** Student outcomes only; infrastructure failures never produce a receipt. */
export const codeTestOutcomeSchema = z.enum(['passed', 'wrong-answer', 'compile-error', 'link-error', 'runtime-error']);
export type CodeTestOutcome = z.infer<typeof codeTestOutcomeSchema>;

export const codeWorkerToolchainSchema = z.strictObject({
  artifactVersion: z.literal('4.5.2'),
  runtimeAbi: z.literal('emception-browser-v1'),
  toolchainLockHash: z.literal('405e9f1fdd936ba31e11247fa1f901eaee24c4fcf641e343505df75c3d539b37'),
});

export type CodeWorkerToolchain = z.infer<typeof codeWorkerToolchainSchema>;

export interface CodeWorkerDefinition extends CodingAssessmentDefinition {
  readonly Environment: CodingAssessmentDefinition['Environment'] & { readonly Runtime?: unknown };
  readonly Execution?: unknown;
}

export interface CodeWorkerRequest {
  readonly schemaVersion: typeof CODE_WORKER_SCHEMA_VERSION;
  readonly definition: CodeWorkerDefinition;
  readonly files: Readonly<Record<string, { readonly content: string; readonly encoding: 'text' }>>;
  readonly toolchain: CodeWorkerToolchain;
}

/** The envelope guard preserves a definition already validated by the backend. */
export const codeWorkerEnvelopeSchema = z.strictObject({
  schemaVersion: z.literal(CODE_WORKER_SCHEMA_VERSION),
  definition: z.looseObject({ Type: z.literal('coding-assignment'), Version: z.literal(1) }),
  files: z.record(z.string(), z.strictObject({ content: z.string(), encoding: z.literal('text') })),
  toolchain: codeWorkerToolchainSchema,
});

export type CodeWorkerEnvelope = z.infer<typeof codeWorkerEnvelopeSchema>;

export const codeWorkerReceiptSchema = z.strictObject({
  schemaVersion: z.literal(CODE_WORKER_SCHEMA_VERSION),
  requestHash: digest,
  manifestHash: digest,
  outcomes: z.array(codeTestOutcomeSchema).min(1).max(CODE_WORKER_MAX_TESTS),
});

export type CodeWorkerReceipt = z.infer<typeof codeWorkerReceiptSchema>;

/** Browser-owned evaluation only; budgets are failures, never student receipts. */
export const codeWorkerEvaluationSchema = z.discriminatedUnion('state', [
  z.strictObject({ state: z.literal('completed'), outcomes: z.array(codeTestOutcomeSchema).min(1).max(CODE_WORKER_MAX_TESTS) }),
  z.strictObject({ state: z.literal('budget-exceeded'), budget: z.enum(['runtime', 'preparation', 'output']) }),
]);
export type CodeWorkerEvaluation = z.infer<typeof codeWorkerEvaluationSchema>;

export const codeWorkerFailureSchema = z.discriminatedUnion('phase', [
  z.strictObject({ schemaVersion: z.literal(1), phase: z.literal('input'), kind: z.literal('invalid-request') }),
  z.strictObject({ schemaVersion: z.literal(1), phase: z.literal('artifact verification'), kind: z.literal('artifact-binding-failed') }),
  z.strictObject({ schemaVersion: z.literal(1), phase: z.literal('runtime server'), kind: z.literal('runtime-server-failed') }),
  z.strictObject({ schemaVersion: z.literal(1), phase: z.literal('browser startup'), kind: z.enum(['browser-startup-failed', 'browser-sandbox-unavailable']) }),
  z.strictObject({ schemaVersion: z.literal(1), phase: z.literal('WebAssembly evaluation'), kind: z.enum([
    'execution-failed', 'runtime-budget-exceeded', 'preparation-budget-exceeded', 'output-budget-exceeded',
  ]) }),
  z.strictObject({ schemaVersion: z.literal(1), phase: z.literal('unavailable'), kind: z.literal('unknown') }),
]);

export type CodeWorkerFailure = z.infer<typeof codeWorkerFailureSchema>;

/** Verify transport integrity; the backend remains the authority for grades. */
export function parseCodeWorkerReceipt(value: unknown, expected: { readonly requestHash: string; readonly testCount: number }): CodeWorkerReceipt {
  const result = codeWorkerReceiptSchema.safeParse(value);
  if (!result.success || !digest.safeParse(expected.requestHash).success
    || !Number.isSafeInteger(expected.testCount) || expected.testCount < 1 || expected.testCount > CODE_WORKER_MAX_TESTS
    || result.data.requestHash !== expected.requestHash || result.data.outcomes.length !== expected.testCount) {
    throw new TypeError('Invalid Code worker receipt.');
  }
  return result.data;
}
