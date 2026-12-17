import type { DirectoryRemovalResult, IFileSystem } from 'emception';
import { expectAssignable, expectError, expectType } from 'tsd';

declare const fs: IFileSystem;
expectType<boolean | undefined>(fs.syncMetadataComplete);
expectType<DirectoryRemovalResult | undefined>(fs.removeDirectorySync?.('/empty'));
expectAssignable<IFileSystem>({ ...fs, syncMetadataComplete: true, removeDirectorySync: () => 'removed' });
expectAssignable<IFileSystem>({ ...fs, removeDirectorySync: () => 'unsupported' });
expectError<IFileSystem>({ ...fs, syncMetadataComplete: 'complete' });
expectError<IFileSystem>({ ...fs, removeDirectorySync: () => true });
expectError<IFileSystem>({ ...fs, removeDirectorySync: async () => 'removed' });
expectError<IFileSystem>({ ...fs, removeDirectorySync: () => 'queued' });
expectError(fs.removeDirectorySync?.(123));

expectType<Promise<DirectoryRemovalResult> | undefined>(fs.removeDirectory?.('/empty'));
expectAssignable<IFileSystem>({ ...fs, removeDirectory: async () => 'removed' });
expectAssignable<IFileSystem>({ ...fs, removeDirectory: async () => 'busy' });
expectError<IFileSystem>({ ...fs, removeDirectory: () => 'removed' });
expectError<IFileSystem>({ ...fs, removeDirectory: async () => true });
expectError<IFileSystem>({ ...fs, removeDirectory: async () => 'queued' });
expectError(fs.removeDirectory?.(123));

expectType<boolean | undefined>(fs.metadataImmutable);
expectAssignable<IFileSystem>({ ...fs, metadataImmutable: true });
expectError<IFileSystem>({ ...fs, metadataImmutable: 'readonly' });
