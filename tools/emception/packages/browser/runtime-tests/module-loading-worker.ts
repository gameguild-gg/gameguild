import { runModuleLoadingSuite } from './module-loading-entry';
import type { ModuleLoadingWorkerMessage } from './module-loading-contract';

void runModuleLoadingSuite().then(
  observations => globalThis.postMessage({ ok: true, observations } satisfies ModuleLoadingWorkerMessage),
  error => globalThis.postMessage({ ok: false, message: error instanceof Error ? error.message : String(error) } satisfies ModuleLoadingWorkerMessage),
);
