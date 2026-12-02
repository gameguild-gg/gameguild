export type NativeTraceInitiator = 'dedicated-worker' | 'renderer-main' | 'other';

export interface NativeWorkerDeletion {
  readonly processId: number;
  readonly threadId: number;
  readonly atUs: number;
}

export interface NativeCompilationOrigin {
  readonly processId: number;
  readonly compilationId: number;
  readonly threadId: number;
  readonly initiator: NativeTraceInitiator;
  readonly startedAtUs: number;
  readonly workerDeletedAtUs?: number;
  readonly notifications: number;
  readonly lastNotificationAtUs?: number;
  readonly notificationsAfterOriginDeletion: number;
}

export interface NativeLateNotification {
  readonly processId: number;
  readonly compilationId: number;
  readonly threadId: number;
  readonly initiator: NativeTraceInitiator;
  readonly atUs: number;
  readonly afterLastWorkerDeletionUs: number;
}

export interface NativeTraceOwnership {
  readonly eventCount: number;
  readonly workers: readonly NativeWorkerDeletion[];
  readonly compilations: readonly NativeCompilationOrigin[];
  readonly notificationsAfterLastWorkerDeletion: readonly NativeLateNotification[];
  readonly unownedNativeScopes: number;
  readonly unownedScopesOverlappingOrAfterLastWorkerDeletion: number;
}

/** Offline attribution only: no live-runtime access or RSS acceptance. */
export type AnalyzeNativeTraceOwnership = (trace: unknown) => NativeTraceOwnership;
