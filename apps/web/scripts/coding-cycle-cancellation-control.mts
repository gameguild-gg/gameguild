import assert from 'node:assert/strict';
import { readFile, readdir, realpath } from 'node:fs/promises';
import { basename } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

interface ProcessIdentity { readonly pid: number; readonly start: string; readonly parent: number; readonly running: boolean }
interface ProcessMetadata extends ProcessIdentity { readonly args: readonly string[] }
export interface CoreCancellationObservation {
  readonly requestAborted: boolean;
  readonly workerStartedBeforeAbort: boolean;
  readonly browserStartedBeforeAbort: boolean;
  readonly observedOwnedProcesses: number;
  readonly survivingOwnedProcesses: number;
}

function disappeared(error: unknown): boolean {
  return error instanceof Error && 'code' in error && (error.code === 'ENOENT' || error.code === 'ESRCH');
}
async function identity(pid: number): Promise<ProcessIdentity | undefined> {
  let raw: string;
  try { raw = await readFile(`/proc/${pid}/stat`, 'utf8'); }
  catch (error) { if (disappeared(error)) return; throw error; }
  const fields = raw.slice(raw.lastIndexOf(')') + 2).trim().split(/\s+/);
  assert.ok(fields[19] && /^\d+$/.test(fields[19]), 'Invalid owned process identity.');
  return { pid, start: fields[19], parent: Number(fields[1]), running: fields[0] !== 'Z' && fields[0] !== 'X' };
}
async function metadata(pid: number): Promise<ProcessMetadata | undefined> {
  const before = await identity(pid);
  if (!before?.running) return;
  let raw: string;
  try { raw = await readFile(`/proc/${pid}/cmdline`, 'utf8'); }
  catch (error) { if (disappeared(error)) return; throw error; }
  if ((await identity(pid))?.start !== before.start) return;
  return { ...before, args: raw.split('\0').filter(Boolean) };
}
async function descendants(parent: ProcessIdentity): Promise<ProcessMetadata[]> {
  if ((await identity(parent.pid))?.start !== parent.start) return [];
  let threads: string[];
  try { threads = await readdir(`/proc/${parent.pid}/task`); }
  catch (error) { if (disappeared(error)) return []; throw error; }
  const children = new Set<number>();
  // A managed API thread, not necessarily the thread-group leader, starts Node.
  for (const thread of threads) {
    try {
      const raw = await readFile(`/proc/${parent.pid}/task/${thread}/children`, 'utf8');
      for (const value of raw.trim().split(/\s+/).filter(Boolean)) children.add(Number(value));
    } catch (error) { if (!disappeared(error)) throw error; }
  }
  const found: ProcessMetadata[] = [];
  for (const pid of children) {
    const child = await metadata(pid);
    if (!child || child.parent !== parent.pid) continue;
    found.push(child, ...await descendants(child));
  }
  return found;
}

/** Test-owned process metadata proves start/cleanup only, never an academic result. */
export async function observeCoreRequestCancellation(
  builtWorker: string, submit: (signal: AbortSignal) => Promise<unknown>,
  budgets: { readonly startupMs: number; readonly cleanupMs: number } = { startupMs: 30_000, cleanupMs: 10_000 },
): Promise<CoreCancellationObservation> {
  assert.equal(process.platform, 'linux', 'Official cancellation requires the existing Linux process oracle.');
  for (const value of Object.values(budgets)) assert.ok(Number.isSafeInteger(value) && value > 0 && value <= 30_000);
  const script = await realpath(builtWorker);
  assert.equal(basename(script), 'worker.mjs');
  const root = await identity(process.pid);
  assert.ok(root?.running);
  const workerMatches = (entry: ProcessMetadata) => basename(entry.args[0] ?? '') === basename(process.execPath) && entry.args.includes(script);
  assert.equal((await descendants(root)).filter(workerMatches).length, 0, 'A previous owned worker is still active.');
  const controller = new AbortController();
  let outcome: 'completed' | 'aborted' | 'failed' | undefined;
  const pending = Promise.resolve().then(() => submit(controller.signal)).then(
    () => { outcome = 'completed'; },
    (error: unknown) => { outcome = controller.signal.aborted && error === controller.signal.reason ? 'aborted' : 'failed'; },
  );
  const tracked = new Map<number, ProcessIdentity>();
  try {
    const deadline = Date.now() + budgets.startupMs;
    let started = false;
    while (Date.now() < deadline) {
      assert.equal(outcome, undefined, 'The official request settled before an owned worker/browser was observed.');
      const workers: ProcessMetadata[] = (await descendants(root)).filter(workerMatches);
      assert.ok(workers.length <= 1, 'More than one official worker started during the cancellation observation.');
      const worker = workers[0];
      if (worker) {
        const owned = [worker, ...await descendants(worker)];
        for (const entry of owned) tracked.set(entry.pid, entry);
        const browsers: ProcessMetadata[] = owned.filter((entry) => /^(?:chrome|chromium|headless_shell)$/.test(basename(entry.args[0] ?? '')));
        let renderer = false;
        for (const browser of browsers) {
          const browserTree = [browser, ...await descendants(browser)];
          for (const entry of browserTree) tracked.set(entry.pid, entry);
          // Accept a real argv flag or Chrome's single retitled argv[0],
          // never renderer-looking text embedded in another argument.
          if (browserTree.some((entry) => entry.args.includes('--type=renderer') ||
              (entry.args.length === 1 && /^(?:\S*\/)?(?:chrome|chromium|headless_shell)\s/.test(entry.args[0] ?? '') &&
               /(?:^|\s)--type=renderer(?:\s|$)/.test(entry.args[0] ?? '')))) renderer = true;
        }
        const current = await identity(worker.pid);
        if (renderer && current?.running && current.start === worker.start) { started = true; break; }
      }
      await delay(50);
    }
    assert.ok(started, 'The official worker/browser did not start before the observation deadline.');
    assert.equal(outcome, undefined, 'The official request completed before cancellation.');
    controller.abort();
    const cleanupDeadline = Date.now() + budgets.cleanupMs;
    let surviving = tracked.size;
    while (Date.now() < cleanupDeadline) {
      for (const entry of [...tracked.values()]) {
        const current = await identity(entry.pid);
        if (current?.running && current.start === entry.start) {
          for (const child of await descendants(entry)) tracked.set(child.pid, child);
        }
      }
      surviving = 0;
      for (const entry of tracked.values()) {
        const current = await identity(entry.pid);
        if (current?.running && current.start === entry.start) surviving++;
      }
      if (outcome && !surviving) break;
      await delay(50);
    }
    assert.equal(outcome, 'aborted', 'The authenticated request must reject with its own abort reason, not a receipt or another error.');
    assert.equal(surviving, 0, 'Official cancellation left an observed owned worker/browser running.');
    await pending;
    return { requestAborted: true, workerStartedBeforeAbort: true, browserStartedBeforeAbort: true,
      observedOwnedProcesses: tracked.size, survivingOwnedProcesses: surviving };
  } finally { controller.abort(); }
}
