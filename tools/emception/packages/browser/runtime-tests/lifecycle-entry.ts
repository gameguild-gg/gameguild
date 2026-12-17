import { createEmception } from '@gameguild/emception-browser';
import { ToolchainPreset } from 'emception';
import { LIFECYCLE_LIMITS, type NativeInputState, type NativeLifecycleSession,
  type NativeRunOutcome } from './lifecycle-contracts';

export async function createNativeLifecycleSession(session: number): Promise<NativeLifecycleSession> {
  const api = await createEmception({ tty: 'none', manifestUrl: '/cdn/manifest.json' });
  const sourcePath = '/home/user/main.cpp';
  const wasmPath = '/home/user/main.wasm';
  let pending: Promise<NativeRunOutcome> | undefined;
  let feed: ((byte: number) => void) | undefined;
  let input: NativeInputState = { stdout: '', stderr: '', starts: 0, reads: 0 };

  async function guarded<T>(operation: (start: () => void) => Promise<T>): Promise<T> {
    let timeout: ReturnType<typeof setTimeout>;
    let stage = 'preparation';
    let rejectDeadline: (cause: Error) => void = () => {};
    const exceeded = new Promise<never>((_resolve, reject) => { rejectDeadline = reject; });
    const arm = (ms: number) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        rejectDeadline(new Error(`Native lifecycle ${stage} budget exceeded`));
        api.dispose();
      }, ms);
    };
    arm(LIFECYCLE_LIMITS.preparationMs);
    try {
      return await Promise.race([operation(() => { stage = 'program'; arm(LIFECYCLE_LIMITS.programMs); }), exceeded]);
    } finally { clearTimeout(timeout!); }
  }

  return {
    async compile(cycle) {
      if (!Number.isInteger(cycle) || cycle < 0 || cycle > 9) throw new Error('Invalid native cycle');
      const phases: string[] = [];
      let starts = 0;
      const source = `#include <stdio.h>\nint main(){puts("input>");fflush(stdout);int c=getchar();if(c==EOF)return 3;fprintf(stderr,"cycle=${cycle}\\n");printf("cycle=${cycle} value=%d\\n",(c-48)*2);return 0;}`;
      await api.workspace.writeFile(sourcePath, source);
      const result = await guarded(start => api.compileAndRun(undefined, {
        stdin: String(cycle), build: { toolchain: ToolchainPreset.CPP, sources: [sourcePath], output: wasmPath },
        onPhase: phase => phases.push(phase),
        onProgramStart() { starts++; phases.push('program-start'); start(); },
      }));
      const bytes = await api.workspace.readFile(wasmPath);
      if (!bytes?.length) throw new Error('Native build produced no executable');
      const digest = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes).buffer);
      const wasmHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      return { cycle, session, phases, starts, wasmHash, result };
    },
    startInput() {
      input = { stdout: '', stderr: '', starts: 0, reads: 0 };
      feed = undefined;
      const decoder = new TextDecoder();
      pending = guarded(start => api.run('wasi-run', [wasmPath], {
        stdin() { input.reads++; return new Promise<number>(resolve => { feed = resolve; }); },
        stdout: bytes => { input.stdout += decoder.decode(bytes, { stream: true }); },
        stderr: bytes => { input.stderr += decoder.decode(bytes, { stream: true }); },
        onProgramStart() { input.starts++; start(); },
      })).then(result => ({ kind: 'result', result }), (cause: unknown) => ({ kind: 'error',
        error: cause instanceof Error ? { name: cause.name, message: cause.message }
          : { name: 'UnknownThrownValue', message: String(cause) } }));
    },
    inputState: () => ({ ...input }),
    finishInput(byte) { if (!feed) throw new Error('No pending input reader'); const resolve = feed; feed = undefined; resolve(byte ?? -1); },
    outcome() { if (!pending) throw new Error('No interactive execution'); return pending; },
    dispose: () => api.dispose(),
  };
}
