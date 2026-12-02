import { BROWSER_QUIESCENCE_LIMITS as limits, type BrowserCpuObservation,
  type BrowserCpuProcess, type BrowserQuiescenceDependencies, type WaitForBrowserQuiescence } from './browser-quiescence-contract.ts';

function readProcesses(value: unknown): readonly BrowserCpuProcess[] {
  if (!value || typeof value !== 'object' || !('processInfo' in value) || !Array.isArray(value.processInfo)) {
    throw new Error('Browser process CPU metrics are missing.');
  }
  const ids = new Set<number>();
  const result = value.processInfo.map((item: unknown): BrowserCpuProcess => {
    if (!item || typeof item !== 'object' || !('id' in item) || typeof item.id !== 'number'
      || !Number.isSafeInteger(item.id) || item.id <= 0 || ids.has(item.id)
      || !('type' in item) || typeof item.type !== 'string' || !item.type.trim()
      || !('cpuTime' in item) || typeof item.cpuTime !== 'number' || !Number.isFinite(item.cpuTime) || item.cpuTime < 0) {
      throw new Error('Browser process CPU metrics are invalid or duplicated.');
    }
    ids.add(item.id);
    return { id: item.id, type: item.type, cpuTime: item.cpuTime };
  }).sort((a, b) => a.id - b.id);
  if (!result.some(process => process.type === 'browser') || !result.some(process => process.type === 'renderer')) {
    throw new Error('Browser process metrics must include the browser and renderer.');
  }
  return result;
}

const timeout = () => new Error(`Browser native work did not become idle within ${limits.timeoutMs}ms.`);

async function boundedRead(connection: BrowserQuiescenceDependencies['connection'], remainingMs: number): Promise<unknown> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([connection.send('SystemInfo.getProcessInfo'), new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(timeout()), remainingMs);
    })]);
  } finally { clearTimeout(timer); }
}

/** Test-only synchronization with browser-native work, never a production dispose delay. */
export const waitForBrowserQuiescence: WaitForBrowserQuiescence = async ({ page, connection, now, sleep, observe }) => {
  const started = now();
  if (!Number.isFinite(started)) throw new Error('Browser observation clock is invalid.');
  const samples: BrowserCpuObservation[] = [];
  let previous: BrowserCpuObservation | undefined;
  let idleSince: number | undefined;
  for (;;) {
    if (page.workers().length) throw new Error('Browser quiescence requires zero live workers.');
    const before = now() - started;
    if (!Number.isFinite(before) || before < 0) throw new Error('Browser observation clock regressed.');
    if (before >= limits.timeoutMs) throw timeout();
    const processes = readProcesses(await boundedRead(connection, limits.timeoutMs - before));
    if (page.workers().length) throw new Error('Live workers appeared during browser quiescence.');
    const elapsedMs = now() - started;
    if (!Number.isFinite(elapsedMs) || elapsedMs < before || (previous && elapsedMs <= previous.elapsedMs)) {
      throw new Error('Browser observation clock did not advance.');
    }
    if (elapsedMs > limits.timeoutMs) throw timeout();
    let cpuRatio: number | null = null;
    if (previous) {
      const priorProcesses = previous.processes;
      for (const process of processes) {
        const prior = priorProcesses.find(item => item.id === process.id && item.type === process.type);
        if (prior && process.cpuTime < prior.cpuTime) throw new Error('Browser process CPU counter regressed.');
      }
      if (processes.length === priorProcesses.length && processes.every((process, index) =>
        process.id === priorProcesses[index].id && process.type === priorProcesses[index].type)) {
        const cpuSeconds = processes.reduce((sum, process, index) => sum + process.cpuTime - priorProcesses[index].cpuTime, 0);
        cpuRatio = cpuSeconds * 1000 / (elapsedMs - previous.elapsedMs);
        if (!Number.isFinite(cpuRatio)) throw new Error('Browser aggregate CPU metrics are invalid.');
      }
    }
    if (cpuRatio !== null && cpuRatio <= limits.maxCpuRatio) idleSince ??= previous?.elapsedMs;
    else idleSince = undefined;
    const sample = { elapsedMs, processes, cpuRatio, idleForMs: idleSince === undefined ? 0 : elapsedMs - idleSince };
    samples.push(sample);
    observe(sample);
    if (sample.idleForMs >= limits.idleMs) return { elapsedMs, samples };
    previous = sample;
    await sleep(Math.min(limits.pollMs, limits.timeoutMs - elapsedMs));
  }
};
