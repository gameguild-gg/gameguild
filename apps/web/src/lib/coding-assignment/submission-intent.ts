import type { CodingSubmission } from '@game-guild/coding';
import type { AssessmentSubmissionRuntimeViewV1 } from '@game-guild/grading';
import {
  createCodeSubmissionEnvelope,
  parseCodeSubmissionEnvelope,
  type CodeSubmissionEnvelope,
} from '@game-guild/grading-adapter-code';

/** One immutable response and key survive an uncertain acknowledgement. */
export interface CodeSubmissionIntent {
  readonly submissionId: string;
  readonly definitionRevisionId: string;
  readonly idempotencyKey: string;
  readonly response: Readonly<Omit<CodeSubmissionEnvelope, 'payload'>> & {
    readonly payload: {
      readonly files: Readonly<Record<string, Readonly<{ content: string; encoding: 'text' }>>>;
    };
  };
}

export function createCodeSubmissionIntent(
  attempt: Pick<AssessmentSubmissionRuntimeViewV1, 'submissionId' | 'definitionRevisionId'>,
  submission: CodingSubmission,
  idempotencyKey: string,
): CodeSubmissionIntent {
  if (!attempt.submissionId.trim() || !attempt.definitionRevisionId.trim() || !idempotencyKey.trim()) {
    throw new TypeError('The Code submission context is incomplete.');
  }
  const response = createCodeSubmissionEnvelope(submission);
  for (const file of Object.values(response.payload.files)) Object.freeze(file);
  Object.freeze(response.payload.files);
  Object.freeze(response.payload);
  Object.freeze(response);
  return Object.freeze({
    submissionId: attempt.submissionId,
    definitionRevisionId: attempt.definitionRevisionId,
    idempotencyKey,
    response,
  });
}

export function confirmsCodeSubmission(
  intent: CodeSubmissionIntent,
  receipt: AssessmentSubmissionRuntimeViewV1 | null | undefined,
): boolean {
  if (receipt?.submissionId !== intent.submissionId || receipt.definitionRevisionId !== intent.definitionRevisionId) return false;
  try {
    const received = parseCodeSubmissionEnvelope(receipt.execution.submittedResponse).payload.files;
    const captured = intent.response.payload.files;
    return Object.keys(received).length === Object.keys(captured).length && Object.entries(captured).every(
      ([path, file]) => Object.hasOwn(received, path) && received[path].content === file.content,
    );
  } catch {
    return false;
  }
}
