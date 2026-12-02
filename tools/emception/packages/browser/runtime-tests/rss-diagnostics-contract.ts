/** Test-only Linux observations; not a resource limit or public SDK API. */
export interface ResidentMapping {
  readonly address: string;
  readonly permissions: string;
  readonly path: string;
  readonly sizeBytes: number;
  readonly rssBytes: number;
  readonly anonymousBytes: number;
  readonly privateDirtyBytes: number;
  readonly swapBytes: number;
}

export type ParseResidentMappings = (smaps: string) => readonly ResidentMapping[];

export interface ResidentProcess {
  readonly id: number;
  readonly type: string;
  readonly cpuTime: number;
}

export interface ResidentProcessObservation {
  readonly id: number;
  readonly type: string;
  readonly cpuTime: number;
  readonly departed: boolean;
  readonly mappings: readonly ResidentMapping[];
}

export type ReadResidentProcesses = (
  processes: readonly ResidentProcess[],
  readText?: (path: string) => Promise<string>,
) => Promise<readonly ResidentProcessObservation[]>;

export interface ResidentTraceComplete {
  readonly stream?: string;
  readonly dataLossOccurred?: boolean;
}

export interface ResidentTraceConnection {
  send(method: 'Tracing.start', params: {
    transferMode: 'ReturnAsStream';
    traceConfig: { recordMode: 'recordUntilFull'; traceBufferSizeInKb: number; includedCategories: readonly string[] };
  }): Promise<unknown>;
  send(method: 'Tracing.end'): Promise<unknown>;
  on(event: 'Tracing.tracingComplete', listener: (result: ResidentTraceComplete) => void): unknown;
  off(event: 'Tracing.tracingComplete', listener: (result: ResidentTraceComplete) => void): unknown;
}

export type StartResidentTrace = (connection: ResidentTraceConnection) => Promise<{
  readonly categories: readonly string[];
  stop(): Promise<{ stream: string }>;
}>;
