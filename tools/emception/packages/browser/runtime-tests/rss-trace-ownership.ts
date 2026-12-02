import type { AnalyzeNativeTraceOwnership, NativeLateNotification, NativeTraceInitiator } from './rss-trace-ownership-contract.ts';

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Native trace record is missing or malformed');
  return value as Record<string, unknown>;
}

function identity(value: unknown, metadata = false): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < (metadata ? 0 : 1)) throw new Error('Invalid native process/thread identity');
  return value;
}

function clock(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > Number.MAX_SAFE_INTEGER) {
    throw new Error('Invalid native trace clock');
  }
  return value;
}

function compilationId(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new Error('Invalid native compilation identity');
  return value;
}

const key = (processId: number, id: number): string => `${processId}:${id}`;
const kind = (name: string): NativeTraceInitiator => name === 'DedicatedWorker thread' ? 'dedicated-worker'
  : name === 'CrRendererMain' ? 'renderer-main' : 'other';

interface Point { processId: number; threadId: number; atUs: number }
interface CompilationPoint extends Point { id: number }

export const analyzeNativeTraceOwnership: AnalyzeNativeTraceOwnership = trace => {
  const input = record(trace).traceEvents;
  if (!Array.isArray(input)) throw new Error('Native trace events are missing');
  const threads = new Map<string, string>();
  const deletions = new Map<string, Point>();
  const starts = new Map<string, CompilationPoint>();
  const notifications: CompilationPoint[] = [];
  const scopes: { processId: number; endUs: number }[] = [];
  for (const value of input) {
    const event = record(value);
    if (event.name !== 'thread_name') continue;
    const thread = key(identity(event.pid, true), identity(event.tid, true));
    const name = record(event.args).name;
    if (typeof name !== 'string' || !name) throw new Error('Native thread name is missing');
    if (threads.has(thread) && threads.get(thread) !== name) throw new Error('Conflicting native thread metadata');
    threads.set(thread, name);
  }
  for (const value of input) {
    const event = record(value);
    const creation = ['wasm.AsyncCompile', 'wasm.StartStreamingCompilation', 'wasm.SyncCompile'].includes(String(event.name));
    const notification = event.name === 'wasm.CompilationChunkFinished';
    const deletion = event.name === 'WorkerScheduler:deleted';
    const scope = ['wasm.ExecuteCompilationUnits', 'wasm.TopTierCompilation', 'wasm.BaselineCompilation'].includes(String(event.name));
    if (!creation && !notification && !deletion && !scope) continue;
    const point = { processId: identity(event.pid), threadId: identity(event.tid), atUs: clock(event.ts) };
    if (event.ph !== (deletion ? 'I' : 'X')) throw new Error('Unsupported native trace phase');
    if (deletion) {
      const thread = key(point.processId, point.threadId);
      if (threads.get(thread) !== 'DedicatedWorker thread' || deletions.has(thread)) throw new Error('Ambiguous native worker lifetime');
      deletions.set(thread, point);
    } else if (scope) {
      scopes.push({ processId: point.processId, endUs: clock(point.atUs + clock(event.dur)) });
    } else {
      const compiled = { ...point, id: compilationId(record(event.args).id) };
      if (notification) notifications.push(compiled);
      else {
        const id = key(point.processId, compiled.id);
        if (starts.has(id)) throw new Error('Duplicate process-scoped compilation identity');
        starts.set(id, compiled);
      }
    }
  }
  if (!starts.size) throw new Error('Native trace contains no compilation origins');
  const lastDeletion = new Map<number, number>();
  for (const deletion of deletions.values()) {
    lastDeletion.set(deletion.processId, Math.max(lastDeletion.get(deletion.processId) ?? 0, deletion.atUs));
  }
  const chunks = new Map<string, CompilationPoint[]>();
  for (const notification of notifications) {
    const id = key(notification.processId, notification.id);
    const origin = starts.get(id);
    if (!origin || notification.atUs < origin.atUs) throw new Error('Native notification lacks a valid compilation origin');
    const entries = chunks.get(id) ?? [];
    entries.push(notification); chunks.set(id, entries);
  }
  const late: NativeLateNotification[] = [];
  const compilations = [...starts.values()].sort((a, b) => a.processId - b.processId || a.id - b.id).map(origin => {
    const thread = key(origin.processId, origin.threadId);
    const name = threads.get(thread);
    if (!name) throw new Error('Compilation origin lacks thread metadata');
    const initiator = kind(name);
    const deletion = deletions.get(thread);
    if (initiator === 'dedicated-worker' && (!deletion || origin.atUs >= deletion.atUs)) throw new Error('Compilation has an incomplete worker lifetime');
    const entries = chunks.get(key(origin.processId, origin.id)) ?? [];
    const finalDeletion = lastDeletion.get(origin.processId);
    for (const entry of entries) {
      if (finalDeletion !== undefined && entry.atUs > finalDeletion) late.push({ processId: entry.processId,
        compilationId: origin.id, threadId: entry.threadId, initiator, atUs: entry.atUs,
        afterLastWorkerDeletionUs: entry.atUs - finalDeletion });
    }
    return { processId: origin.processId, compilationId: origin.id, threadId: origin.threadId, initiator, startedAtUs: origin.atUs,
      ...(deletion ? { workerDeletedAtUs: deletion.atUs } : {}), notifications: entries.length,
      ...(entries.length ? { lastNotificationAtUs: entries.reduce((last, entry) => Math.max(last, entry.atUs), origin.atUs) } : {}),
      notificationsAfterOriginDeletion: deletion ? entries.filter(entry => entry.atUs > deletion.atUs).length : 0 };
  });
  return { eventCount: input.length,
    workers: [...deletions.values()].sort((a, b) => a.processId - b.processId || a.atUs - b.atUs), compilations,
    notificationsAfterLastWorkerDeletion: late.sort((a, b) => a.atUs - b.atUs || a.processId - b.processId || a.compilationId - b.compilationId),
    unownedNativeScopes: scopes.length,
    unownedScopesOverlappingOrAfterLastWorkerDeletion: scopes.filter(scope => {
      const deletion = lastDeletion.get(scope.processId);
      return deletion !== undefined && scope.endUs > deletion;
    }).length };
};
