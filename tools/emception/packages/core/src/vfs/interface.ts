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

export interface IFileSystem {
  readFile(path: string): Promise<Uint8Array | null>;
  writeFile(path: string, data: Uint8Array): Promise<boolean>;
  exists(path: string): Promise<boolean>;
  stat(path: string): Promise<FSStats | null>;
  readdir(path: string): Promise<string[]>;
  deleteFile(path: string): Promise<boolean>;
  mkdir(path: string): Promise<boolean>;

  /** Optional cache-only capabilities; their absence must not start async I/O. */
  readFileSync?(path: string): Uint8Array | null;
  writeFileSync?(path: string, data: Uint8Array): void;
  existsSync?(path: string): boolean;
  statSync?(path: string): FSStats | null;
  readdirSync?(path: string): string[];
  deleteFileSync?(path: string): boolean;
  mkdirSync?(path: string): void;
  /** Clear a backend when supported; callers must await asynchronous stores. */
  clear?(): void | Promise<void>;
}
