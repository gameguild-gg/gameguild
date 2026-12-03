import type { mountVFSFS } from '@gameguild/emception-browser';

type Expect<T extends true> = T;
type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type IsAny<T> = 0 extends (1 & T) ? true : false;
type Assignable<A, B> = [A] extends [B] ? true : false;

type FS = Parameters<typeof mountVFSFS>[0];
type Node = ReturnType<FS['createNode']>;
type NodeOps = Required<Node['node_ops']>;
type StreamOps = Required<Node['stream_ops']>;
type Stream = Parameters<StreamOps['read']>[0];

export type VFSFSContracts = [
    Expect<Same<IsAny<FS>, false>>,
    Expect<Same<IsAny<Node>, false>>,
    Expect<Same<IsAny<NodeOps['lookup']>, false>>,
    Expect<Same<IsAny<StreamOps['write']>, false>>,
    Expect<Same<Parameters<FS['createNode']>[0], Node | null>>,
    Expect<Same<Parameters<FS['createNode']>[1], string>>,
    Expect<Same<ReturnType<FS['mount']>, Node>>,
    Expect<Same<Parameters<NodeOps['lookup']>, [Node, string]>>,
    Expect<Same<ReturnType<NodeOps['getattr']>['size'], number>>,
    Expect<Same<ReturnType<NodeOps['getattr']>['mtime'], Date>>,
    Expect<Same<Parameters<NodeOps['setattr']>[1]['size'], number | undefined>>,
    Expect<Same<Parameters<StreamOps['read']>, [Stream, Uint8Array | Int8Array, number, number, number]>>,
    Expect<Same<Assignable<Int8Array, Parameters<StreamOps['read']>[1]>, true>>,
    Expect<Same<Assignable<Int8Array, Parameters<StreamOps['write']>[1]>, true>>,
    Expect<Same<Assignable<Int8Array, Parameters<StreamOps['msync']>[1]>, true>>,
    Expect<Same<ReturnType<StreamOps['read']>, number>>,
    Expect<Same<ReturnType<StreamOps['mmap']>, { ptr: number; allocated: boolean }>>,
    Expect<Same<ReturnType<StreamOps['msync']>, number>>,
    Expect<Same<ReturnType<StreamOps['llseek']>, number>>,
    Expect<Same<Parameters<NonNullable<FS['cwd']>>, []>>,
    Expect<Same<Assignable<Omit<FS, 'cwd'>, FS>, true>>,
    Expect<Same<Assignable<Omit<FS, 'filesystems'>, FS>, true>>,
    Expect<Same<Assignable<number, Parameters<NodeOps['lookup']>[1]>, false>>,
    Expect<Same<Assignable<string, Parameters<StreamOps['read']>[1]>, false>>,
    Expect<Same<Assignable<{ size: string }, Parameters<NodeOps['setattr']>[1]>, false>>,
    Expect<Same<Assignable<() => string, StreamOps['llseek']>, false>>,
];
