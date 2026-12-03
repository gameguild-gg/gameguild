import type { FSStats, IFileSystem, IOProvider, WorkerHandle } from 'emception';
import { HeadlessIOProvider } from 'emception';
import { expectAssignable, expectError, expectType } from 'tsd';

const asyncOnly = {
    readFile: async () => null,
    writeFile: async () => false,
    exists: async () => false,
    stat: async () => null,
    readdir: async () => [],
    deleteFile: async () => false,
    mkdir: async () => false,
};
expectAssignable<IFileSystem>(asyncOnly);
declare const optional: IFileSystem;
declare const stats: FSStats;
declare const nativeWorker: Worker;
declare const worker: WorkerHandle;

expectAssignable<WorkerHandle>(nativeWorker);
const onMessage = (event: { data: unknown }) => { void event.data; };
const onError = (event: { error?: unknown; message?: string }) => { void event.error; };
worker.addEventListener('message', onMessage);
worker.removeEventListener('message', onMessage);
worker.addEventListener('error', onError);
worker.removeEventListener('error', onError);
expectError(worker.removeEventListener('error', onMessage));
expectError(worker.removeEventListener('message', (event: { data: string }) => event.data));
expectError(worker.removeEventListener('close', onError));

expectType<Uint8Array | null | undefined>(optional.readFileSync?.('/file'));
expectType<FSStats | null | undefined>(optional.statSync?.('/file'));
expectType<string[] | undefined>(optional.readdirSync?.('/'));
expectType<boolean | undefined>(optional.existsSync?.('/file'));
expectAssignable<IFileSystem>({ ...asyncOnly, readFileSync: () => null });
expectAssignable<IFileSystem>({ ...asyncOnly, statSync: () => stats });
expectAssignable<IFileSystem>({ ...asyncOnly, writeFileSync: () => undefined });
expectAssignable<IFileSystem>({ ...asyncOnly, readdirSync: () => [] });
expectAssignable<IFileSystem>({ ...asyncOnly, existsSync: () => false });
expectAssignable<IFileSystem>({ ...asyncOnly, mkdirSync: () => undefined });
expectAssignable<IFileSystem>({ ...asyncOnly, deleteFileSync: () => true });
expectAssignable<IFileSystem>({ ...asyncOnly, clear: () => undefined });
expectAssignable<IFileSystem>({ ...asyncOnly, clear: async () => undefined });
expectError<IFileSystem>({ ...asyncOnly, readFileSync: () => 'bytes' });
expectError<IFileSystem>({ ...asyncOnly, readFileSync: (path: number) => Uint8Array.of(path) });
expectError<IFileSystem>({ ...asyncOnly, statSync: () => 'metadata' });
expectError<IFileSystem>({ ...asyncOnly, readdirSync: () => [1] });
expectError<IFileSystem>({ ...asyncOnly, existsSync: () => 'yes' });
expectError<IFileSystem>({ ...asyncOnly, deleteFileSync: () => undefined });
expectError<IFileSystem>({ ...asyncOnly, clear: async () => 'cleared' });

const headless = new HeadlessIOProvider();
headless.setStdinEcho(true);
headless.setStdinEcho(false);
expectAssignable<IOProvider>(headless);
expectError(headless.setStdinEcho('enabled'));
