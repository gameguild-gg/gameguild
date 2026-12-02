import type { CDPSession } from '@playwright/test';
import type { ReadResidentProcesses, ResidentTraceConnection, StartResidentTrace } from './rss-diagnostics-contract.js';
import { readResidentProcesses } from './rss-diagnostics.mjs';
import { startResidentTrace } from './rss-trace.mjs';

declare const connection: CDPSession;
const actualProtocol: ResidentTraceConnection = connection;
const start: StartResidentTrace = startResidentTrace;
const read: ReadResidentProcesses = readResidentProcesses;
const trace = await start(actualProtocol);
const result: { stream: string } = await trace.stop();
const processes = await read([{ id: 1, type: 'renderer', cpuTime: 0 }]);
const residentBytes: number | undefined = processes[0]?.mappings[0]?.rssBytes;
void result;
void residentBytes;
