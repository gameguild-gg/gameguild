import type { Terminal } from '@xterm/xterm';
import type { TTYBridge } from '@gameguild/emception-xterm';
import type { WorkerClient } from '../src/worker-client.js';
import type { createIdeTerminal, IdeTerminal } from '../../ide/src/components/ide-terminal.js';
import type { restoreIdeWorkspace, IdeWorkspaceState } from '../../ide/src/components/ide-workspace-state.js';
import type { LineBuffer } from 'emception';
import type { MiniShell } from '@gameguild/emception-browser';

type Expect<T extends true> = T;
type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Checks = [
  Expect<Same<TTYBridge['dispose'], () => void>>,
  Expect<Same<ConstructorParameters<typeof WorkerClient>[2], (() => void) | undefined>>,
  Expect<Same<Parameters<typeof createIdeTerminal>, [Terminal, () => void]>>,
  Expect<Same<ReturnType<typeof createIdeTerminal>, IdeTerminal>>,
  Expect<Same<Parameters<IdeTerminal['bindInput']>, [TTYBridge]>>,
  Expect<Same<ReturnType<IdeTerminal['dispose']>, void>>,
  Expect<Same<Parameters<Parameters<IdeTerminal['withInput']>[0]>[0], () => Promise<number>>>,
  Expect<Same<ReturnType<typeof restoreIdeWorkspace>, IdeWorkspaceState>>,
  Expect<Same<Parameters<typeof restoreIdeWorkspace>[1], string | null>>,
  Expect<Same<ReturnType<LineBuffer['feed']>, string | null>>,
  Expect<Same<ReturnType<MiniShell['start']>, Promise<void>>>,
  Expect<Same<string extends NonNullable<ConstructorParameters<typeof WorkerClient>[2]> ? true : false, false>>,
];
export type LifecycleContracts = Checks;
