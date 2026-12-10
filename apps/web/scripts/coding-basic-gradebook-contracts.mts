export const CODING_BASIC_GRADEBOOK_STAGES = [
  'withheld', 'released', 'refreshed', 'fresh-session', 'completed-course',
] as const;

export interface CodingBasicGradebookEvidence {
  readonly family: 'function' | 'standard-io';
  readonly answer: 'correct' | 'incorrect';
  readonly stage: (typeof CODING_BASIC_GRADEBOOK_STAGES)[number];
  readonly instructorScoreUnits: number;
  readonly instructorMaxScoreUnits: number;
  readonly runtimeScoreUnits: number | null;
  readonly runtimeMaxScoreUnits: number | null;
  readonly projectionScoreUnits: number | null;
  readonly projectionMaxScoreUnits: number | null;
  readonly workspaceScoreUnits: number | null;
  readonly coursePercentUnits: number | null;
  readonly workspaceCoursePercentUnits: number | null;
  readonly contributionCount: number;
  readonly memberSessionVerified: boolean;
  readonly enrollmentIdentityMatched: boolean;
  readonly contributionIdentityMatched: boolean;
  readonly feedbackMatched: boolean;
  readonly uiScoreMatched: boolean;
  readonly uiTotalMatched: boolean;
  readonly practiceProjectionUnchanged: boolean;
  readonly academicWrites: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isList(value: unknown): value is readonly unknown[] { return Array.isArray(value); }

export function assertCodingBasicGradebook(evidence: unknown): asserts evidence is readonly CodingBasicGradebookEvidence[] {
  if (!isList(evidence) || evidence.length !== 20 || !evidence.every(isRecord)) {
    throw new TypeError('Basic gradebook needs both answer variants, families and every actual stage.');
  }
  for (const family of ['function', 'standard-io']) for (const answer of ['correct', 'incorrect']) {
    for (const stage of CODING_BASIC_GRADEBOOK_STAGES) {
      const rows = evidence.filter(row => row.family === family && row.answer === answer && row.stage === stage);
      const row = rows[0];
      const expected = answer === 'correct' ? 10_000 : 0;
      const visible = stage !== 'withheld';
      if (rows.length !== 1 || !row || row.instructorScoreUnits !== expected || row.instructorMaxScoreUnits !== 10_000 ||
          row.runtimeScoreUnits !== (visible ? expected : null) || row.runtimeMaxScoreUnits !== (visible ? 10_000 : null) ||
          row.projectionScoreUnits !== (visible ? expected : null) || row.projectionMaxScoreUnits !== (visible ? 10_000 : null) ||
          row.workspaceScoreUnits !== (visible ? expected : null) || row.coursePercentUnits !== (visible ? expected : null) ||
          row.workspaceCoursePercentUnits !== (visible ? expected : null) ||
          row.memberSessionVerified !== true || row.enrollmentIdentityMatched !== true || row.contributionIdentityMatched !== true ||
          row.feedbackMatched !== true || row.uiScoreMatched !== true || row.uiTotalMatched !== true ||
          row.practiceProjectionUnchanged !== true || row.academicWrites !== 0 ||
          (stage === 'withheld' ? row.contributionCount !== 0 :
            stage === 'completed-course' ? row.contributionCount !== 2 : row.contributionCount !== 1 && row.contributionCount !== 2)) {
        throw new TypeError('Basic gradebook lost an actual identity, withheld/released score, total, UI or practice isolation guarantee.');
      }
    }
  }
}
