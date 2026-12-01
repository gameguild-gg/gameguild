export interface DisposedBrowserPage {
  workers(): readonly unknown[];
}

export interface LeakDetectionConnection {
  send(method: 'Memory.simulatePressureNotification' | 'HeapProfiler.collectGarbage', params?: { level: 'critical' }): Promise<unknown>;
}

export type CollectDisposedBrowserGarbage = (page: DisposedBrowserPage, connection: LeakDetectionConnection, browserConnection: LeakDetectionConnection) => Promise<void>;
