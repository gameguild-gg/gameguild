import type { CodeSubmissionEnvelope } from '@game-guild/grading-adapter-code';
import type { AssessmentSubmissionRuntimeViewV1 } from '@game-guild/grading';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { confirmsCodeSubmission, createCodeSubmissionIntent, type CodeSubmissionIntent } from './submission-intent';

it('uses the canonical response contract without adding a wire version', () => {
  expectTypeOf<CodeSubmissionIntent['response']>().toExtend<CodeSubmissionEnvelope>();
  expectTypeOf<CodeSubmissionIntent['response']['contentType']>().toEqualTypeOf<'coding-assignment'>();
  expectTypeOf<CodeSubmissionIntent['response']['payloadSchema']>().toEqualTypeOf<'code-files'>();
});

const attempt = { submissionId: 'attempt-a', definitionRevisionId: 'revision-a' };
function capture() {
  return { schemaVersion: 1 as const, files: [
    { fileId: 'main', path: '/home/user/main.cpp', content: 'int main() { return 0; }', encoding: 'text' as const },
  ] };
}
function receipt(response: CodeSubmissionEnvelope): AssessmentSubmissionRuntimeViewV1 {
  return {
    ...attempt,
    assessmentId: 'assessment-a', enrollmentId: 'enrollment-a', status: 'submitted', attemptNumber: 1,
    courseGroupId: null, draftVersion: 1, version: 2, startedAt: '2026-12-04T00:00:00.000Z',
    submittedAt: '2026-12-04T00:01:00.000Z', submittedByUserId: 'learner-a', contentCompleted: false,
    execution: {
      executionId: 'execution-a', definitionRevisionId: attempt.definitionRevisionId, context: 'official-submission',
      executionSnapshotHash: 'snapshot-a', deliveryHash: 'delivery-a', status: 'awaitingReview',
      delivery: { schemaVersion: 1, definitionRevisionId: attempt.definitionRevisionId, executionSnapshotHash: 'snapshot-a', itemOrder: ['code'], items: {} },
      submittedResponse: response, history: [], itemMaxScores: {}, activeRoundId: 'round-a',
      instructorVisibleResult: null, learnerVisibleResult: null, requiresInstructorReview: true, released: false,
    },
  };
}

describe('captured Code submission intent', () => {
  it.each([
    { family: 'function', content: 'int sum(int left, int right) { return left + right; }' },
    { family: 'standard-io', content: '#include <stdio.h>\nint main() { int a,b; scanf("%d%d", &a, &b); printf("%d\\n", a+b); }' },
  ])('$family keeps the exact response bytes and key while another actor/revision captures independently', ({ family, content }) => {
    const editor = capture();
    editor.files[0].content = content;
    const first = createCodeSubmissionIntent(attempt, editor, `${family}-retry-key`);
    const serialized = JSON.stringify(first.response);
    editor.files[0].content = 'later bytes for another actor and revision';
    const second = createCodeSubmissionIntent({ submissionId: 'attempt-b', definitionRevisionId: 'revision-b' }, editor, `${family}-other-key`);

    expect(JSON.stringify(first.response)).toBe(serialized);
    expect(first.idempotencyKey).toBe(`${family}-retry-key`);
    expect(first.response.payload.files['/home/user/main.cpp'].content).toBe(content);
    expect(second.response.payload.files['/home/user/main.cpp'].content).toBe(editor.files[0].content);
    expect(first.response).not.toBe(second.response);
    expect(confirmsCodeSubmission(first, receipt(first.response))).toBe(true);
    expect(confirmsCodeSubmission(first, { ...receipt(second.response), submissionId: 'attempt-b', definitionRevisionId: 'revision-b' })).toBe(false);
    expect(JSON.stringify(first.response)).toBe(serialized);
  });

  it('copies and freezes every level without freezing the editor-owned buffer', () => {
    const editor = capture();
    const intent = createCodeSubmissionIntent(attempt, editor, 'submit-key');
    editor.files[0]!.content = 'later local edit';
    expect(intent.response.payload.files['/home/user/main.cpp'].content).toBe('int main() { return 0; }');
    for (const value of [intent, intent.response, intent.response.payload, intent.response.payload.files, intent.response.payload.files['/home/user/main.cpp']]) {
      expect(Object.isFrozen(value)).toBe(true);
    }
    expect(Object.isFrozen(editor)).toBe(false);
    expect(intent.idempotencyKey).toBe('submit-key');
    expect(confirmsCodeSubmission(intent, receipt(intent.response))).toBe(true);
  });

  it('accepts an empty delta without inventing starter changes', () => {
    const intent = createCodeSubmissionIntent(attempt, { schemaVersion: 1, files: [] }, 'key');
    expect(intent.response.payload.files).toEqual({});
    expect(confirmsCodeSubmission(intent, receipt(intent.response))).toBe(true);
  });

  it.each(['submissionId', 'definitionRevisionId', 'idempotencyKey'] as const)('rejects an incomplete %s', (part) => {
    expect(() => createCodeSubmissionIntent({ ...attempt, ...(part === 'idempotencyKey' ? {} : { [part]: '' }) }, capture(), part === 'idempotencyKey' ? '' : 'key')).toThrow('context is incomplete');
  });

  it('compares response paths independently of object ordering', () => {
    const intent = createCodeSubmissionIntent(attempt, { ...capture(), files: [
      ...capture().files, { fileId: 'extra', path: '/home/user/extra.cpp', encoding: 'text', content: 'int helper() { return 1; }' },
    ] }, 'key');
    const reordered = { ...intent.response, payload: { files: Object.fromEntries(Object.entries(intent.response.payload.files).reverse()) } };
    expect(confirmsCodeSubmission(intent, receipt(reordered))).toBe(true);
  });

  it.each([null, undefined])('never treats an absent receipt as confirmation (%s)', (value) => {
    expect(confirmsCodeSubmission(createCodeSubmissionIntent(attempt, capture(), 'key'), value)).toBe(false);
  });

  it.each(['attempt', 'revision', 'missing', 'extra', 'content', 'encoding', 'schema'] as const)('rejects a divergent receipt (%s)', (part) => {
    const intent = createCodeSubmissionIntent(attempt, capture(), 'key');
    const received = receipt(structuredClone(intent.response));
    if (part === 'attempt') received.submissionId = 'attempt-b';
    if (part === 'revision') received.definitionRevisionId = 'revision-b';
    if (part === 'missing') received.execution.submittedResponse = null;
    if (part === 'extra') received.execution.submittedResponse = { ...intent.response, payload: { files: { ...intent.response.payload.files, '/home/user/extra.cpp': { encoding: 'text', content: 'extra' } } } };
    if (part === 'content') received.execution.submittedResponse = { ...intent.response, payload: { files: { '/home/user/main.cpp': { encoding: 'text', content: 'other' } } } };
    if (part === 'encoding') received.execution.submittedResponse = { ...intent.response, payload: { files: { '/home/user/main.cpp': { encoding: 'binary', content: 'other' } } } };
    if (part === 'schema') received.execution.submittedResponse = { ...intent.response, payloadSchema: 'another-schema' };
    expect(confirmsCodeSubmission(intent, received)).toBe(false);
  });
});
