import type { TTYBridge } from '@gameguild/emception-browser';
import type { Terminal } from '@xterm/xterm';
import { LineBuffer } from 'emception';

export interface IdeTerminal {
  bindInput(bridge: TTYBridge): void;
  clear(): void;
  dispose(): void;
  withInput<T>(operation: (stdin: () => Promise<number>) => Promise<T>): Promise<T>;
  write(text: string): void;
  writeError(text: string): void;
  writeLine(text: string): void;
}

export function createIdeTerminal(terminal: Terminal, onClear: () => void): IdeTerminal {
  let bridge: TTYBridge | undefined;
  let releaseInput: (() => void) | undefined;

  const dispose = () => {
    releaseInput?.();
    bridge?.dispose();
    bridge = undefined;
  };

  return {
    bindInput(input) {
      if (bridge === input) return;
      dispose();
      bridge = input;
    },
    clear() { terminal.clear(); onClear(); },
    dispose,
    async withInput(operation) {
      const input = bridge;
      if (!input) throw new Error('IDE terminal input is not bound');
      if (releaseInput) throw new Error('IDE terminal input already has an owner');
      let released = false;
      const bytes: number[] = [];
      const line = new LineBuffer();
      const release = () => {
        if (released) return;
        released = true;
        bytes.length = 0;
        line.reset();
        input.setStdinEcho(false);
        input.exitExclusiveStdin();
        if (releaseInput === release) releaseInput = undefined;
      };
      releaseInput = release;
      input.enterExclusiveStdin();
      input.setStdinEcho(true);
      const stdin = async (): Promise<number> => {
        if (released) return -1;
        if (bytes.length > 0) return bytes.shift()!;
        while (!released) {
          const byte = await input.readByteExclusive();
          if (released || byte === null || byte === -1) return -1;
          const submitted = line.feed(byte);
          if (submitted !== null) {
            for (const value of new TextEncoder().encode(submitted)) bytes.push(value);
            bytes.push(10);
            return bytes.shift()!;
          }
        }
        return -1;
      };
      try { return await operation(stdin); }
      finally { release(); }
    },
    write: text => terminal.write(text),
    writeError: text => terminal.writeln(`\x1b[31m${text}\x1b[0m`),
    writeLine: text => terminal.writeln(text),
  };
}
