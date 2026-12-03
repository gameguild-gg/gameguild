/**
 * Virtual filesystem interface used by the orchestrator.
 * All backends (LazyFS, MemFS, IDBFS, OverlayFS) implement this.
 */

export interface FSStats {
  type: 'file' | 'dir' | 'symlink';
  size: number;
  mode: number;
  mtimeNs: bigint;
  symlinkTarget?: string;
}

export type DirectoryRemovalResult =
  | 'removed' | 'not-found' | 'not-directory' | 'not-empty'
  | 'read-only' | 'busy' | 'unsupported';

export interface IFileSystem {
  readFile(path: string): Promise<Uint8Array | null>;
  writeFile(path: string, data: Uint8Array): Promise<boolean>;
  exists(path: string): Promise<boolean>;
  stat(path: string): Promise<FSStats | null>;
  readdir(path: string): Promise<string[]>;
  deleteFile(path: string): Promise<boolean>;
  mkdir(path: string): Promise<boolean>;
  /** Nonrecursive removal; success means committed storage, not queued I/O. */
  removeDirectory?(path: string): Promise<DirectoryRemovalResult>;

  /** Optional cache-only capabilities; their absence must not start async I/O. */
  readFileSync?(path: string): Uint8Array | null;
  writeFileSync?(path: string, data: Uint8Array): void;
  existsSync?(path: string): boolean;
  statSync?(path: string): FSStats | null;
  readdirSync?(path: string): string[];
  deleteFileSync?(path: string): boolean;
  mkdirSync?(path: string): void;
  /** True only when sync stat/readdir describe the entire namespace, not a partial cache. */
  readonly syncMetadataComplete?: boolean;
  /** Namespace/type metadata is immutable for this instance's lifetime; completeness is separate. */
  readonly metadataImmutable?: boolean;
  /** Nonrecursive, authoritative removal. Unsupported stores must not mutate or queue I/O. */
  removeDirectorySync?(path: string): DirectoryRemovalResult;
  /** Clear a backend when supported; callers must await asynchronous stores. */
  clear?(): void | Promise<void>;
}
