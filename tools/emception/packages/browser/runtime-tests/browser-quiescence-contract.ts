import type { DisposedBrowserPage } from './leak-observer-contract.ts';

export const BROWSER_QUIESCENCE_LIMITS = {
  timeoutMs: 30_000,
  idleMs: 2_000,
  pollMs: 500,
  maxCpuRatio: 0.05,
} as const;

export interface BrowserCpuProcess {
  readonly id: number;
  readonly type: string;
  readonly cpuTime: number;
}

export interface BrowserCpuObservation {
  readonly elapsedMs: number;
  readonly processes: readonly BrowserCpuProcess[];
  readonly cpuRatio: number | null;
  readonly idleForMs: number;
}

export interface BrowserQuiescenceDependencies {
  readonly page: DisposedBrowserPage;
  readonly connection: { send(method: 'SystemInfo.getProcessInfo'): Promise<unknown> };
  readonly now: () => number;
  readonly sleep: (milliseconds: number) => Promise<void>;
  readonly observe: (observation: BrowserCpuObservation) => void;
}

export interface BrowserQuiescenceResult {
  readonly elapsedMs: number;
  readonly samples: readonly BrowserCpuObservation[];
}

export type WaitForBrowserQuiescence = (dependencies: BrowserQuiescenceDependencies) => Promise<BrowserQuiescenceResult>;
