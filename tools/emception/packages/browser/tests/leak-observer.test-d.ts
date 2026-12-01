import type { CollectDisposedBrowserGarbage, DisposedBrowserPage, LeakDetectionConnection } from '../runtime-tests/leak-observer-contract.js';

declare const collect: CollectDisposedBrowserGarbage;
declare const page: DisposedBrowserPage;
declare const connection: LeakDetectionConnection;
const result: Promise<void> = collect(page, connection, connection);
void result;
