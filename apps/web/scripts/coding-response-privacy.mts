import type { ConsoleMessage, Page, Request, Worker } from 'playwright/test';
import { inspect } from 'node:util';
import { randomUUID } from 'node:crypto';
import { installCodingConsoleSnapshot, restoreCodingConsoleSnapshot } from './coding-console-snapshot.mts';
import type { CodingLearnerStorageObservation, CodingLearnerStorageScope } from './coding-private-projection-contracts.mts';

export interface CodingResponsePrivacyCollector {
  readonly pending: readonly Promise<void>[];
  readonly pendingReads: number;
  readonly scannedResponses: number;
  readonly scannedLogs: number;
  readonly logObserverActive: boolean;
  readonly privateLeaks: number;
  readonly snapshotInstallFailures: number;
  inspectStorage(scope: CodingLearnerStorageScope): Promise<CodingLearnerStorageObservation>;
  inspectDocument(): Promise<void>;
  drain(): Promise<void>;
  finish(): Promise<void>;
}

/** Keep completed-response inspection alive; drain reads before navigation or closure. */
export function observeCodingResponsePrivacy(
  page: Page, marker: string, onLeak: () => void, onError: (message: string) => void,
): CodingResponsePrivacyCollector {
  const pending: Promise<void>[] = [];
  let reading = 0;
  let scanned = 0;
  let logs = 0;
  let leaks = 0;
  let snapshotInstallFailures = 0;
  let observingLogs = true;
  let closing: Promise<void> | undefined;
  const observedLogs = new WeakSet<ConsoleMessage>();
  const snapshotKey = `__coding_console_${randomUUID().replaceAll('-', '')}`;
  const options = { key: snapshotKey, marker };
  const setup = page.addInitScript(installCodingConsoleSnapshot, options);
  pending.push(setup.then(() => undefined).catch(() => onError('Browser console snapshot setup failed.')));
  const leak = (channel: string) => {
    leaks++;
    onLeak();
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
    if (message.text().includes(marker)) { logs++; leak('browser log'); return; }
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
    pending.push(scan);
  };
  const pageError = (error: Error) => {
    logs++;
    if (error.message.includes(marker) || error.stack?.includes(marker)) leak('browser error');
  };
  const workerListeners = new Map<Worker, () => void>();
  const workerCreated = (worker: Worker) => {
    if (workerListeners.has(worker)) return;
    const closed = () => {
      worker.off('console', consoleMessage);
      workerListeners.delete(worker);
    };
    workerListeners.set(worker, closed);
    worker.on('console', consoleMessage);
    worker.once('close', closed);
    // A missed installation keeps the strict event reader; no event is waived.
    pending.push(worker.evaluate(installCodingConsoleSnapshot, options).catch(() => { snapshotInstallFailures++; }));
  };
  const completed = (request: Request) => {
    if (!['document', 'fetch', 'xhr'].includes(request.resourceType())) return;
    reading++;
    const scan = (async () => {
      const response = await request.response();
      if (!response?.ok() || !/text\/html|text\/x-component|application\/json/.test(response.headers()['content-type'] ?? '')) return;
      const body = await response.text();
      scanned++;
      if (body.includes(marker)) {
        leak('response');
      }
    })().catch((error: unknown) => {
      onError(error instanceof Error ? error.message : 'Response privacy observation failed.');
    }).finally(() => { reading--; });
    pending.push(scan);
  };
  const drain = async (): Promise<void> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        (async () => {
          await setup;
          if (observingLogs) await page.evaluate(installCodingConsoleSnapshot, options);
          let observed: number;
          do {
            observed = pending.length;
            await Promise.all(pending.slice());
          } while (observed !== pending.length);
        })(),
        new Promise<never>((_resolve, reject) => {
          timer = setTimeout(() => reject(new Error('Privacy observation still has an unfinished response-body read.')), 30_000);
        }),
      ]);
    } finally { if (timer) clearTimeout(timer); }
  };
  page.on('requestfinished', completed);
  page.on('console', consoleMessage);
  page.on('pageerror', pageError);
  page.on('worker', workerCreated);
  for (const worker of page.workers()) workerCreated(worker);
  return {
    pending,
    get pendingReads() { return reading; },
    get scannedResponses() { return scanned; },
    get scannedLogs() { return logs; },
    get logObserverActive() { return observingLogs; },
    get privateLeaks() { return leaks; },
    get snapshotInstallFailures() { return snapshotInstallFailures; },
    async inspectDocument() {
      if ((await page.content()).includes(marker)) leak('document');
    },
    async inspectStorage(scope) {
      if (Object.values(scope).some(value => !value.trim())) throw new TypeError('A complete learner workspace storage scope is required.');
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
        page.off('requestfinished', completed);
        page.off('console', consoleMessage);
        page.off('pageerror', pageError);
        page.off('worker', workerCreated);
        for (const [worker, closed] of workerListeners) {
          worker.off('console', consoleMessage);
          worker.off('close', closed);
        }
        workerListeners.clear();
        observingLogs = false;
        await drain();
        for (const worker of workers) {
          try { await worker.evaluate(restoreCodingConsoleSnapshot, snapshotKey); }
          catch (error) { if (page.workers().includes(worker)) throw error; }
        }
        if (!page.isClosed()) await page.evaluate(restoreCodingConsoleSnapshot, snapshotKey);
        await (await setup).dispose();
      })();
      return closing;
    },
  };
}
