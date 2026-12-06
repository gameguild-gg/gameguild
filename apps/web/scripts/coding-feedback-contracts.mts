export const CODING_FEEDBACK_THEMES = ['light', 'dark'] as const;
export const CODING_DIAGNOSTIC_STATES = ['passed', 'failed', 'stale'] as const;

export interface CodingDiagnosticEvidence {
  readonly family: 'function' | 'standard-io';
  readonly theme: (typeof CODING_FEEDBACK_THEMES)[number];
  readonly state: (typeof CODING_DIAGNOSTIC_STATES)[number];
  readonly contrastRatio: number;
}

export interface CodingReviewFeedbackEvidence {
  readonly family: 'function' | 'standard-io';
  readonly unchangedStarterIdentified: boolean;
  readonly changedResponseNoteAbsent: boolean;
  readonly frozenSourceReadOnly: boolean;
}

function isReadonlyArray(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

export function assertCodingDiagnosticEvidence(evidence: readonly CodingDiagnosticEvidence[]): void {
  if (!isReadonlyArray(evidence) || evidence.length !== 12) throw new TypeError('Both coding families require all diagnostic theme/state observations.');
  for (const family of ['function', 'standard-io'] as const) {
    for (const theme of CODING_FEEDBACK_THEMES) {
      for (const state of CODING_DIAGNOSTIC_STATES) {
        const entries = evidence.filter(value => value.family === family && value.theme === theme && value.state === state);
        const ratio = entries[0]?.contrastRatio;
        if (entries.length !== 1 || typeof ratio !== 'number' || !Number.isFinite(ratio) || ratio < 4.5 || ratio > 21) {
          throw new TypeError('Each diagnostic state requires an observed text contrast of at least 4.5:1.');
        }
      }
    }
  }
}

export function assertCodingReviewFeedbackEvidence(evidence: readonly CodingReviewFeedbackEvidence[]): void {
  if (!isReadonlyArray(evidence) || evidence.length !== 2) throw new TypeError('Both coding families require frozen review feedback observations.');
  for (const family of ['function', 'standard-io'] as const) {
    const entries = evidence.filter(value => value.family === family);
    const value = entries[0];
    if (entries.length !== 1 || !value || value.unchangedStarterIdentified !== true ||
        value.changedResponseNoteAbsent !== true || value.frozenSourceReadOnly !== true) {
      throw new TypeError('Frozen review must identify unchanged starters without mislabeling changed code.');
    }
  }
}
