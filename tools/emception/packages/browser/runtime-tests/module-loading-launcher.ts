import type { ModuleLoadingObservation, ModuleLoadingWorkerMessage } from './module-loading-contract';
export { runModuleLoadingSuite } from './module-loading-entry';

export async function runModuleLoadingWorkerSuite(): Promise<readonly ModuleLoadingObservation[]> {
  const worker = new Worker(new URL('./module-loading-worker.ts', import.meta.url), { type: 'module' });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Module-loading Worker did not complete within 15 seconds.')), 15_000);
      worker.onmessage = (event: MessageEvent<ModuleLoadingWorkerMessage>) => {
        if (event.data.ok) resolve(event.data.observations);
        else reject(new Error(event.data.message));
      };
      worker.onerror = event => reject(new Error(event.message));
    });
  } finally {
    clearTimeout(timer);
    worker.onmessage = null;
    worker.onerror = null;
    worker.terminate();
  }
}
