/** Independent Linux measurements; these are observations, not an acceptance oracle. */
export interface ResidentRollup {
  readonly rssBytes: number;
  readonly pssBytes: number;
  readonly privateBytes: number;
  readonly anonymousBytes: number;
  readonly swapBytes: number;
}

export type ParseResidentRollup = (text: string) => ResidentRollup;
