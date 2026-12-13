import type { ConsoleMessage, Page, Worker } from 'playwright/test';
import { inspect } from 'node:util';
import { randomUUID } from 'node:crypto';
import { observeCodingResponsePrivacy, type CodingResponsePrivacyCollector } from './coding-response-privacy.mts';
import { installCodingConsoleSnapshot, restoreCodingConsoleSnapshot } from './coding-console-snapshot.mts';
import type { CodingLearnerStorageObservation, CodingLearnerStorageScope } from './coding-private-projection-contracts.mts';

export interface CodingLearnerPrivacyCollector extends CodingResponsePrivacyCollector {
  readonly scannedLogs: number;
  readonly logObserverActive: boolean;
  readonly privateLeaks: number;
  readonly snapshotInstallFailures: number;
  inspectStorage(scope: CodingLearnerStorageScope): Promise<CodingLearnerStorageObservation>;
  inspectDocument(): Promise<void>;
}

const observedPages = new WeakSet<Page>();

/** One owned console/storage observer; independent HTTP observers remain composable. */
export function observeCodingLearnerPrivacy(
  page: Page, marker: string, onLeak: () => void, onError: (message: string) => void,
): CodingLearnerPrivacyCollector {
  if (observedPages.has(page)) throw new TypeError('This page already has an owned learner privacy observer.');
  observedPages.add(page);
  const pending: Promise<void>[] = [];
  let logs = 0;
  let leaks = 0;
  let snapshotInstallFailures = 0;
  let observingLogs = true;
  let closing: Promise<void> | undefined;
  type Operation = 'init-script-register' | 'console-argument-read' | 'worker-snapshot-install' |
    'page-snapshot-install' | 'worker-snapshot-restore' | 'page-snapshot-restore' | 'init-script-dispose';
  const operations = new Map<symbol, Operation>();
  function track<T>(kind: Operation, operation: Promise<T>): Promise<T> {
    const id = Symbol(kind);
    operations.set(id, kind);
    return operation.finally(() => { operations.delete(id); });
  }
  const observedLogs = new WeakSet<ConsoleMessage>();
  const snapshotKey = `__coding_console_${randomUUID().replaceAll('-', '')}`;
  const options = { key: snapshotKey, marker };
  const setup = track('init-script-register', page.addInitScript(installCodingConsoleSnapshot, options));
  pending.push(setup.then(() => undefined).catch(() => onError('Browser console snapshot setup failed.')));
  const recordLeak = () => { leaks++; onLeak(); };
  const responses = observeCodingResponsePrivacy(page, marker, recordLeak, onError);
  const leak = (channel: string) => {
    recordLeak();
    onError(`A learner-visible ${channel} contains protected fixture data.`);
  };
  const consoleMessage = (message: ConsoleMessage) => {
    if (observedLogs.has(message)) return;
    observedLogs.add(message);
    const text = message.text();
    const prefix = `${snapshotKey}=`;
    const offset = text.lastIndexOf(prefix);
    if (offset >= 0) {
      try {
        const value: unknown = JSON.parse(text.slice(offset + prefix.length));
        if (value === null || typeof value !== 'object' || Object.keys(value).length !== 3 ||
          !('inspected' in value) || typeof value.inspected !== 'boolean' ||
          !('leaked' in value) || typeof value.leaked !== 'boolean' || !('failure' in value) ||
          (value.failure !== null && value.failure !== 'limit' && value.failure !== 'unreadable') ||
          value.inspected !== (value.failure === null)) throw new TypeError('Invalid console snapshot.');
        if (!value.inspected) { onError(`Browser log privacy observation failed (${value.failure === 'limit' ? 'snapshot-limit' : 'unreadable-value'}).`); return; }
        logs++;
        if (value.leaked || text.includes(marker)) leak('browser log');
      } catch { onError('Browser console snapshot acknowledgement is invalid.'); }
      return;
    }
    if (text.includes(marker)) { logs++; leak('browser log'); return; }
    const scan = (async () => {
      const args: unknown[] = await Promise.all(message.args().map(async arg => {
        const value: unknown = await arg.jsonValue();
        return value;
      }));
      const snapshot = inspect(args, { depth: null, maxArrayLength: null, maxStringLength: null,
        customInspect: false, getters: false, colors: false });
      logs++;
      if (snapshot.includes(marker)) leak('browser log');
    })().catch((error: unknown) => {
      const kind = error instanceof Error && /(?:context.*destroyed|context.*closed|target.*closed|object.*collected)/i.test(error.message)
        ? 'context-closed' : 'unreadable-value';
      onError(`Browser log privacy observation failed (${kind}).`);
    });
    pending.push(track('console-argument-read', scan));
  };
  const pageError = (error: Error) => {
    logs++;
    if (error.message.includes(marker) || error.stack?.includes(marker)) leak('browser error');
  };
  const workerListeners = new Map<Worker, () => void>();
  const whileWorkerAlive = async (worker: Worker, operation: () => Promise<unknown>): Promise<boolean> => {
    const lifetime = Promise.withResolvers<boolean>();
    const closed = () => { lifetime.resolve(false); };
    worker.once('close', closed);
    try {
      if (!page.workers().includes(worker)) return false;
      return await Promise.race([operation().then(() => true), lifetime.promise]);
    } finally { worker.off('close', closed); }
  };
  const workerCreated = (worker: Worker) => {
    if (workerListeners.has(worker)) return;
    const closed = () => {
      worker.off('console', consoleMessage);
      workerListeners.delete(worker);
    };
    workerListeners.set(worker, closed);
    worker.on('console', consoleMessage);
    worker.once('close', closed);
    // An installation miss retains strict event inspection; no event is waived.
    pending.push(track('worker-snapshot-install', whileWorkerAlive(worker, () => worker.evaluate(installCodingConsoleSnapshot, options))
      .then(installed => { if (!installed) snapshotInstallFailures++; })
      .catch(() => { snapshotInstallFailures++; })));
  };
  const drain = async (): Promise<void> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        (async () => {
          await setup;
          if (observingLogs) await track('page-snapshot-install', page.evaluate(installCodingConsoleSnapshot, options));
          let observed: number;
          do {
            observed = responses.pending.length + pending.length;
            await Promise.all([responses.drain(), ...pending]);
          } while (observed !== responses.pending.length + pending.length);
        })(),
        new Promise<never>((_resolve, reject) => {
          timer = setTimeout(() => reject(new Error('Privacy observation still has an unfinished browser read.')), 30_000);
        }),
      ]);
    } finally { if (timer) clearTimeout(timer); }
  };
  page.on('console', consoleMessage);
  page.on('pageerror', pageError);
  page.on('worker', workerCreated);
  for (const worker of page.workers()) workerCreated(worker);
  return {
    get pending() { return [...responses.pending, ...pending]; },
    get pendingReads() { return responses.pendingReads; },
    get scannedResponses() { return responses.scannedResponses; },
    get scannedLogs() { return logs; },
    get logObserverActive() { return observingLogs; },
    get privateLeaks() { return leaks; },
    get snapshotInstallFailures() { return snapshotInstallFailures; },
    async inspectDocument() {
      if ((await page.content()).includes(marker)) leak('document');
    },
    async inspectStorage(scope) {
      // Object.values falls back to any[] for an interface, so the callback keeps the scope's value type.
      if (Object.values(scope).some((value: string) => !value.trim())) throw new TypeError('A complete learner workspace storage scope is required.');
      const observation = await page.evaluate(({ scope, marker }): CodingLearnerStorageObservation => {
        const local = Object.keys(localStorage).map(key => [key, localStorage.getItem(key) ?? '']);
        const session = Object.keys(sessionStorage).map(key => [key, sessionStorage.getItem(key) ?? '']);
        const expectedKey = `gameguild.coding.workspace.${[scope.tenantId, scope.revisionId, scope.userId, scope.submissionId, scope.workspaceId]
          .map(encodeURIComponent).join('.')}.v1`;
        const owned = local.filter(([key]) => key === expectedKey);
        let publicWorkspaceFiles = 0;
        let workspaceMatchesScope = owned.length === 0;
        if (owned.length === 1 && owned[0]) {
          let stored: unknown;
          try { stored = JSON.parse(owned[0][1]); }
          catch { throw new Error('The owned learner workspace contains unreadable JSON.'); }
          if (stored !== null && typeof stored === 'object' && 'schemaVersion' in stored && stored.schemaVersion === 1 &&
            'files' in stored && Array.isArray(stored.files)) {
            const files: readonly unknown[] = stored.files;
            publicWorkspaceFiles = files.length;
            workspaceMatchesScope = files.length <= 1 && files.every(file => file !== null && typeof file === 'object' &&
              'path' in file && file.path === scope.publicPath && 'encoding' in file && file.encoding === 'text' &&
              'content' in file && typeof file.content === 'string');
          }
        }
        return { localRecords: local.length, sessionRecords: session.length, ownedWorkspaceRecords: owned.length,
          publicWorkspaceFiles, workspaceMatchesScope,
          privateLeaks: [...local, ...session].filter(entry => entry.some(value => value.includes(marker))).length };
      }, { scope, marker });
      if (observation.privateLeaks) leak('browser storage');
      return observation;
    },
    drain,
    finish() {
      closing ??= (async () => {
        const workers = [...workerListeners.keys()];
        page.off('console', consoleMessage);
        page.off('pageerror', pageError);
        page.off('worker', workerCreated);
        for (const [worker, closed] of workerListeners) {
          worker.off('console', consoleMessage);
          worker.off('close', closed);
        }
        workerListeners.clear();
        observingLogs = false;
        const failures: unknown[] = [];
        const drained = await Promise.allSettled([responses.finish(), drain()]);
        for (const outcome of drained) if (outcome.status === 'rejected') failures.push(outcome.reason);
        const restoration = Promise.allSettled([
          ...workers.map(worker => track('worker-snapshot-restore', (async () => {
            try { await whileWorkerAlive(worker, () => worker.evaluate(restoreCodingConsoleSnapshot, snapshotKey)); }
            catch (error) { if (page.workers().includes(worker)) throw error; }
          })())),
          ...(page.isClosed() ? [] : [track('page-snapshot-restore', page.evaluate(restoreCodingConsoleSnapshot, snapshotKey))]),
          track('init-script-dispose', setup.then(script => script.dispose())),
        ]);
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          const restored = await Promise.race([
            restoration,
            new Promise<never>((_resolve, reject) => {
              timer = setTimeout(() => reject(new Error('Privacy observer restoration still has an unfinished browser operation.')), 30_000);
            }),
          ]);
          for (const outcome of restored) if (outcome.status === 'rejected') failures.push(outcome.reason);
        } catch (error: unknown) { failures.push(error); }
        finally {
          if (timer) clearTimeout(timer);
          observedPages.delete(page);
        }
        if (failures.length) {
          const unfinished = [...new Set([...operations.values(), ...(responses.pendingReads ? ['response-body-read'] : [])])].sort();
          throw new AggregateError(failures,
            `The learner privacy observer could not finish cleanly (unfinished: ${unfinished.join(', ') || 'none'}; rejected: ${failures.length}).`);
        }
      })();
      return closing;
    },
  };
}
