import { describe, expect, it } from 'vitest';
import { parseScoreValue } from '@game-guild/grading';
import { codeAssessmentTypeAdapter, parseCodeSubmissionEnvelope } from '@game-guild/grading-adapter-code';
import definitions from '../../../../../packages/features/coding/fixtures/coding-publication-cases.json';
import responses from '../../../../../packages/features/grading-adapter-code/fixtures/code-response-cases.json';
import { codingAssignmentToAuthoringDefinition } from './coding-surface-bridge';
import { narrowCodingAssignmentContent } from './types';

function authoredContent(family: 'function' | 'standard-io') {
  const source = definitions[family];
  return {
    ...source,
    Data: { Files: { ...source.Data.Files, ...responses.authoredFiles } },
  };
}

function projection(family: 'function' | 'standard-io') {
  const wire = narrowCodingAssignmentContent(authoredContent(family));
  if (!wire) throw new Error('The shared authored fixture must be valid before decoding a response.');
  return codeAssessmentTypeAdapter.projectAuthoring({
    itemId: 'code', maxScore: parseScoreValue(10000),
    definition: codingAssignmentToAuthoringDefinition(wire),
  });
}

describe.each(['function', 'standard-io'] as const)('shared %s response contract', family => {
  it.each(responses.definitionRejected)('CG-CONTRACT-IDENTITY-001: rejects $id', row => {
    expect(narrowCodingAssignmentContent({ ...authoredContent(family), ...row.overrides })).toBeNull();
  });

  it.each(responses.accepted)('CG-CONTRACT-PARITY-001: accepts $id with exact canonical text', row => {
    const envelope = parseCodeSubmissionEnvelope(row.envelope);
    const decoded = codeAssessmentTypeAdapter.decodeResponse(envelope, projection(family));
    const actual = Object.fromEntries(decoded.submission.files.map(file => [
      file.path, { content: file.content, encoding: file.encoding },
    ]));
    expect(actual).toEqual(row.expectedFiles);
  });

  it.each(responses.identityRejected)('CG-CONTRACT-IDENTITY-001: rejects $id', row => {
    const frozen = projection(family);
    expect(() => codeAssessmentTypeAdapter.decodeResponse(parseCodeSubmissionEnvelope(row.envelope), frozen)).toThrow();
  });

  it.each(responses.responseRejected)('CG-PROJECTION-PRIVATE-001: rejects $id', row => {
    const frozen = projection(family);
    expect(() => codeAssessmentTypeAdapter.decodeResponse(parseCodeSubmissionEnvelope(row.envelope), frozen)).toThrow();
  });
});
