/**
 * Public, embedder-friendly entry point for Emception.
 *
 * The historical `boot()` and `bootInWorker()` exports return a grab-bag of
 * internal classes (`ToolRunner`, `MiniShell`, `TTYBridge`, `WorkerClient`)
 * which is great for the bundled IDE but overwhelming for an LMS course
 * widget that just wants to "compile and run this C file".
 *
 * `createEmception()` is the small, stable surface for those embedders:
 *
 *     import { createEmception } from '@gameguild/emception-browser';
 *
 *     const em = await createEmception({
 *         container: document.getElementById('terminal')!,
 *         manifestUrl: '/cdn/manifest.json',
 *     });
 *
 *     await em.workspace.writeFile('/home/user/main.c', 'int main(){return 0;}');
 *     const result = await em.run('clang', ['/home/user/main.c', '-o', '/home/user/a.wasm']);
 *     console.log(result.exitCode, result.stdout, result.stderr);
 *
 *     em.dispose();
 *
 * The implementation is a thin façade over `bootInWorker()`. The richer
 * `boot()` / `bootInWorker()` exports remain available for advanced use.
 */

import { HeadlessIOProvider, RuntimeFeatureUnavailableError, ToolchainPreset } from 'emception';
import type {
    EmceptionAPI,
    EmceptionEventListener,
    EmceptionEventMap,
    EmceptionEventName,
    FileEntry,
    NativeBuildConfig,
    RunOptions,
    ToolResult,
    Unsubscribe,
    WorkspaceBuildConfig,
    WorkspaceAPI,
} from 'emception';
import { DEFAULT_MANIFEST_URL } from './manifest.js';
import { createCanvasAPI } from './canvas.js';
import type { CanvasAPI } from './canvas.js';
import type { WorkerClientRunOptions as WorkerRunOptions } from './worker-client.js';
import { WorkerClient } from './worker-client.js';

/**
 * Default manifest URL used when `manifestUrl` is omitted. Points at the
 * matching `@gameguild/emception-toolchain` package on jsDelivr so a host can
 * boot emception with zero configuration:
 *
 *     await createEmception({ container: el }); // uses DEFAULT_MANIFEST_URL
 *
 * Override `manifestUrl` only when self-hosting the same versioned artifacts.
 */
export { DEFAULT_MANIFEST_URL } from './manifest.js';

export interface CreateEmceptionOptions {
    /**
     * Optional. Either an HTMLElement to mount a new xterm.js Terminal into,
     * or an existing `Terminal` instance to reuse (advanced).
     *
     * Required when `tty` is `'xterm'` (the default). Ignored when `tty`
     * is `'none'`.
     */
    container?: HTMLElement | import('@xterm/xterm').Terminal;
    /**
    * Terminal binding. Defaults to `'xterm'` when `container`
     * is provided, `'none'` otherwise.
     *
     * - `'xterm'` — mount or reuse an xterm.js Terminal in `container`.
     * - `'none'` — no terminal; stdout/stderr go to `onStdout` / `onStderr`
     *   callbacks. Useful for headless / batch / SSR-friendly use cases
     *   like an LMS auto-grader running tests in a web worker.
     */
    tty?: 'xterm' | 'none';
    /** Headless stdout sink. Only used when `tty: 'none'`. */
    onStdout?: (text: string) => void;
    /** Headless stderr sink. Only used when `tty: 'none'`. */
    onStderr?: (text: string) => void;
    /**
     * URL of a self-hosted manifest produced by `npm run build:manifest`.
     *
     * If omitted, falls back to {@link DEFAULT_MANIFEST_URL}, which pins the
     * matching `@gameguild/emception-toolchain` version on jsDelivr.
     */
    manifestUrl?: string;
}

export type BrowserStdin = RunOptions['stdin'] | (() => number | null | Promise<number>);

export type BrowserRunOptions = Omit<RunOptions, 'stdin'> & {
    /** Browser byte reader used by interactive terminal programs. */
    stdin?: BrowserStdin;
};

export interface BrowserEmceptionAPI extends Omit<EmceptionAPI, 'run'> {
    run(cmd: string, argv?: string[], opts?: BrowserRunOptions): Promise<ToolResult>;
    /** Browser-owned canvas build/runtime boundary. */
    readonly canvas: CanvasAPI;
}

export async function createEmception(opts: CreateEmceptionOptions = {}): Promise<BrowserEmceptionAPI> {
    const manifestUrl = opts.manifestUrl ?? DEFAULT_MANIFEST_URL;
    const tty = opts.tty ?? (opts.container ? 'xterm' : 'none');

    if (tty === 'xterm') {
        if (!opts.container) {
            throw new Error(
                "createEmception: tty: 'xterm' requires a `container` (HTMLElement or Terminal). " +
                "Pass `tty: 'none'` for headless mode.",
            );
        }
        // Lazy import: avoid pulling the heavy boot chain (which transitively
        // references a `*.py?raw` asset via the emscripten subprocess shim)
        // into hosts that only need headless mode, and to keep this module
        // loadable from pure-Node test runners.
        const { bootInWorker } = await import('./index.js');
        const { client } = await bootInWorker(manifestUrl, opts.container);
        return wrap(client);
    }

    // tty: 'none' — headless: spawn worker + WorkerClient directly with
    // a HeadlessIOProvider. No xterm, no DOM.
    const io = new HeadlessIOProvider({ onStdout: opts.onStdout, onStderr: opts.onStderr });
    const worker = new Worker(new URL('./worker-entry', import.meta.url), {
        type: 'module',
        name: 'emception-toolchain-headless',
    });
    let client: WorkerClient | undefined;
    try {
        client = new WorkerClient(worker, io);
        const absoluteManifestUrl = new URL(manifestUrl, self.location.href).href;
        await client.boot(absoluteManifestUrl);
        return wrap(client);
    } catch (error) {
        if (client) client.terminate();
        else worker.terminate();
        throw error;
    }
}

function wrap(client: WorkerClient): BrowserEmceptionAPI {
    const encoder = new TextEncoder();
    const toBytes = (data: Uint8Array | string): Uint8Array =>
        typeof data === 'string' ? encoder.encode(data) : data;

    // Minimal in-closure event emitter.
    const listeners = new Map<EmceptionEventName, Set<EmceptionEventListener<EmceptionEventName>>>();
    function on<E extends EmceptionEventName>(event: E, listener: EmceptionEventListener<E>): Unsubscribe {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(listener as EmceptionEventListener<EmceptionEventName>);
        return () => listeners.get(event)?.delete(listener as EmceptionEventListener<EmceptionEventName>);
    }
    function emit<E extends EmceptionEventName>(event: E, payload: EmceptionEventMap[E]): void {
        listeners.get(event)?.forEach((fn) => (fn as EmceptionEventListener<E>)(payload));
    }

    // Local workspace state.
    let currentBuild: WorkspaceBuildConfig = { toolchain: ToolchainPreset.CPP };
    let currentWorkspaceName = 'default';
    let nativeBuildSequence = 0;
    const mountPath = () => `/home/user/${currentWorkspaceName}`;

    /** Translate a core RunOptions into the browser WorkerClient RunOptions. */
    function toBrowserOpts(opts: BrowserRunOptions): WorkerRunOptions {
        const browser: WorkerRunOptions = {
            cwd: opts.cwd ?? mountPath(),
            env: { ...currentBuild.env, ...opts.env },
            hints: opts.preloadBundles ? { bundlesNeeded: [...opts.preloadBundles] } : undefined,
        };
        if (typeof opts.stdout === 'function') {
            const fn = opts.stdout;
            browser.onStdout = (text: string) => { (fn as (c: Uint8Array) => void)(encoder.encode(text)); };
        }
        if (typeof opts.stderr === 'function') {
            const fn = opts.stderr;
            browser.onStderr = (text: string) => { (fn as (c: Uint8Array) => void)(encoder.encode(text)); };
        }
        if (typeof opts.onProgramStart === 'function') browser.onProgramStart = opts.onProgramStart;
        if (typeof opts.stdin === 'string') {
            browser.stdinBytes = encoder.encode(opts.stdin === 'none' ? '' : opts.stdin);
        } else if (opts.stdin instanceof Uint8Array) {
            browser.stdinBytes = new Uint8Array(opts.stdin);
        } else if (typeof opts.stdin === 'function') {
            browser.stdin = opts.stdin as () => number | null | Promise<number>;
        } else if (opts.stdin !== undefined) {
            throw new RuntimeFeatureUnavailableError('Browser stdin supports finite string/Uint8Array input or an interactive byte reader; stream inputs are unavailable.');
        }
        return browser;
    }

    async function run(cmd: string, argv?: string[], opts?: BrowserRunOptions): Promise<ToolResult> {
        const start = Date.now();
        // ToolRunner's contract is C-style argv (argv[0] = program name; the wasm
        // module receives argv.slice(1)). Accept both the documented pure-args
        // form and the explicit program-name form without double-prepending.
        const rest = [...(argv ?? [])];
        const normalized = rest[0] === cmd ? rest : [cmd, ...rest];
        const result = await client.run(cmd, normalized, toBrowserOpts(opts ?? {}));
        const toolResult: ToolResult = { ...result, durationMs: Date.now() - start, timedOut: false };
        emit('exit', { exitCode: toolResult.exitCode, durationMs: toolResult.durationMs });
        return toolResult;
    }

    // Recursive VFS listing helper.
    async function walkDir(dir: string): Promise<Array<{ path: string } & FileEntry>> {
        const names = await client.listDir(dir);
        const entries: Array<{ path: string } & FileEntry> = [];
        for (const name of names) {
            const p = dir === '/' ? `/${name}` : `${dir}/${name}`;
            const children = await client.listDir(p);
            if (children.length > 0) {
                entries.push(...(await walkDir(p)));
            } else {
                entries.push({ path: p, content: '', visibility: 'public' });
            }
        }
        return entries;
    }

    const workspace: WorkspaceAPI = {
        list: async () => ['default'],
        switch: async (name: string) => { currentWorkspaceName = name; },
        reset: async () => client.resetVfs(),
        readFile: (path: string) => client.getFile(path),
        writeFile: async (path: string, data: Uint8Array | string) =>
            client.writeFile(path, toBytes(data)),
        deleteFile: (path: string) => client.deleteFile(path),
        listFiles: async () => walkDir(mountPath()),
        setVisibility: async () => { /* metadata-only, no-op */ },
        getBuild: async () => currentBuild,
        setBuild: async (build: WorkspaceBuildConfig) => { currentBuild = build; },
        exportZip: async () => { throw new Error('exportZip is not supported in the browser embedder'); },
        importZip: async () => { throw new Error('importZip is not supported in the browser embedder'); },
    };

    const api: EmceptionAPI = {
        workspace,
        run,
        compileAndRun: async (sourceOrFiles?, opts?) => {
            const { compileAndRun: pipeline, TOOLCHAIN_PRESETS } = await import('./presets.js');
            const stdin = opts?.stdin;
            if (stdin !== undefined && typeof stdin !== 'string' && !(stdin instanceof Uint8Array)) {
                throw new RuntimeFeatureUnavailableError('Browser compileAndRun stdin requires finite string or Uint8Array input.');
            }
            let stdoutBuf = '';
            let stderrBuf = '';
            const onStdout = sinkToCallback(opts?.stdout, encoder, (s) => { stdoutBuf += s; });
            const onStderr = sinkToCallback(opts?.stderr, encoder, (s) => { stderrBuf += s; });
            const toolchain = (opts?.build?.toolchain as ToolchainPreset | undefined) ?? currentBuild.toolchain;

            // `runTests` supplies existing VFS paths through build.sources.
            // The low-level convenience pipeline accepts source *text* and
            // writes it to its default main.cpp, so using it here would erase
            // the contract of TestPlan and compile the wrong file. Compile
            // every persisted source directly through the same public preset
            // argv, then link them as one program.
            const nativeBuild = toolchain === ToolchainPreset.CMake || toolchain === ToolchainPreset.Python
                ? undefined
                : opts?.build as Partial<NativeBuildConfig> | undefined;
            const plannedSources = nativeBuild?.sources ?? opts?.sources;
            if (sourceOrFiles === undefined && plannedSources && plannedSources.length > 0) {
                const sourcePaths = [...new Set(plannedSources)];
                const preset = TOOLCHAIN_PRESETS[toolchain];
                if (!preset || !('compileTool' in preset) || !('linkTool' in preset)) {
                    throw new Error(`compileAndRun: toolchain '${toolchain}' does not support native source builds`);
                }

                // Every native build gets private scratch files. Reusing a
                // shorter output path can leave stale bytes in Emscripten's
                // process-local VFS mapping and corrupt a later WASM module.
                const scratchPrefix = `/tmp/emception-build-${++nativeBuildSequence}`;
                const objectPaths = sourcePaths.map((_, index) => `${scratchPrefix}-${index}.o`);
                const wasmPath = nativeBuild?.output ?? `${scratchPrefix}.wasm`;
                const scratchPaths = nativeBuild?.output
                    ? objectPaths
                    : [...objectPaths, wasmPath];
                const runOptions = {
                    ...(opts?.cwd ? { cwd: opts.cwd } : {}),
                    ...(opts?.stdout ? { stdout: opts.stdout } : {}),
                    ...(opts?.stderr ? { stderr: opts.stderr } : {}),
                };

                try {
                    // An explicit artifact path is caller-owned and remains
                    // after the run, but it must never be linked over stale
                    // VFS contents from a previous invocation.
                    if (nativeBuild?.output) {
                        await Promise.allSettled([client.deleteFile(wasmPath)]);
                    }

                    opts?.onPhase?.('compile');
                    for (let index = 0; index < sourcePaths.length; index++) {
                        const compile = await run(
                            preset.compileTool,
                            preset.compileArgv({
                                sourcePath: sourcePaths[index]!,
                                objectPath: objectPaths[index]!,
                            }),
                            runOptions,
                        );
                        if (compile.exitCode !== 0) return { ...compile, phase: 'compile' };
                    }

                    const linkArgs = preset.linkArgv({
                        objectPath: objectPaths[0]!,
                        wasmPath,
                    });
                    const firstObjectIndex = linkArgs.indexOf(objectPaths[0]!);
                    if (firstObjectIndex === -1) {
                        throw new Error('compileAndRun: preset linker argv does not contain its object path');
                    }
                    linkArgs.splice(firstObjectIndex, 1, ...objectPaths);
                    opts?.onPhase?.('link');
                    const link = await run(preset.linkTool, linkArgs, runOptions);
                    if (link.exitCode !== 0) return { ...link, phase: 'link' };

                    opts?.onPhase?.('run');
                    const executed = await run('wasi-run', ['wasi-run', wasmPath], {
                        ...runOptions,
                        ...(opts?.onProgramStart ? { onProgramStart: opts.onProgramStart } : {}),
                        ...(stdin === undefined ? {} : { stdin }),
                    });
                    return { ...executed, phase: 'run' };
                } finally {
                    await Promise.allSettled(scratchPaths.map((path) => client.deleteFile(path)));
                }
            }

            // ponytail: CompileAndRunOptions has no timeoutMs field; the
            // underlying free-fn does not plumb timeouts through. Skip
            // silently until presets gains a timeout hook.
            const pipelineOpts = {
                toolchain,
                source: typeof sourceOrFiles === 'string'
                    ? sourceOrFiles
                    : Array.isArray(sourceOrFiles) && sourceOrFiles.length > 0
                        ? sourceOrFiles[0]!
                        : (opts?.sources?.[0] ?? ''),
                cwd: opts?.cwd,
                stdin,
                onStdout,
                onStderr,
                onPhase: (phase: import('./presets.js').CompilePhase) => {
                    if (phase !== 'write') opts?.onPhase?.(phase);
                },
            };
            const pipelineApi: EmceptionAPI = opts?.onProgramStart ? {
                ...api,
                run: (command, argv, runOptions) => api.run(command, argv, {
                    ...runOptions,
                    ...(command === 'wasi-run' ? { onProgramStart: opts.onProgramStart } : {}),
                }),
            } : api;
            const result = await pipeline(pipelineApi, pipelineOpts);
            if (result.finalPhase === 'run' && result.run) {
                // presets types `.run` as the browser ToolResult (no timing);
                // api.run actually enriches it at runtime, so cast is sound.
                const r = result.run as ToolResult;
                return {
                    phase: 'run',
                    exitCode: r.exitCode,
                    stdout: stdoutBuf || r.stdout,
                    stderr: stderrBuf || r.stderr,
                    durationMs: r.durationMs,
                    timedOut: r.timedOut,
                };
            }
            if (result.finalPhase !== 'compile' && result.finalPhase !== 'link') {
                throw new Error('compileAndRun: pipeline ended without an execution result');
            }
            const failed = (result.finalPhase === 'compile' ? result.compile : result.link) as ToolResult | undefined;
            return {
                phase: result.finalPhase,
                exitCode: result.exitCode,
                stdout: stdoutBuf || failed?.stdout || '',
                stderr: stderrBuf || failed?.stderr || '',
                durationMs: failed?.durationMs ?? 0,
                timedOut: false,
            };
        },
        runTests: async (plan, opts) => {
            const { runTests: engine } = await import('emception/testing');
            return engine(api, plan, opts);
        },
        on,
        dispose: () => {
            emit('exit', { exitCode: -1, durationMs: 0 });
            client.terminate();
        },
    };
    return { ...api, canvas: createCanvasAPI(api) };
}

/**
 * Build an {@link EmceptionAPI} façade on top of an already-booted
 * {@link WorkerClient}. Exposed for hosts (e.g. the bundled IDE) that boot
 * the worker themselves via {@link bootInWorker} and need the same
 * high-level surface that {@link createEmception} returns.
 */
export function wrapWorkerClient(client: WorkerClient): BrowserEmceptionAPI {
    return wrap(client);
}

/**
 * Translate a `stdout`/`stderr` RunOptions sink into the `(text: string) => void`
 * callback shape that `presets.compileAndRun` expects. `'capture'` accumulates
 * into the supplied `onCapture` setter; function sinks receive encoded bytes.
 */
function sinkToCallback(
    sink: RunOptions['stdout'] | RunOptions['stderr'] | undefined,
    encoder: TextEncoder,
    onCapture: (text: string) => void,
): ((text: string) => void) | undefined {
    if (sink === undefined || sink === 'none') return undefined;
    if (sink === 'capture') return onCapture;
    if (typeof sink === 'function') {
        const fn = sink as (chunk: Uint8Array) => void | Promise<void>;
        return (text: string) => { fn(encoder.encode(text)); };
    }
    return undefined;
}
