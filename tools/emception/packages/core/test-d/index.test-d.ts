/**
 * emception - tsd type tests
 *
 * Run: pnpm --filter emception run test:types
 * Requires a build first (handled by the script).
 */
import type {
    CompileOptions,
    EmceptionAPI,
    FileEntry,
    NativeBuildConfig,
    RunOptions,
    TestCase,
    TestCaseResult,
    TestPlan,
    TestReport,
    ToolResult,
    WorkspaceAPI,
    WorkspaceBuildConfig,
    WorkspaceOptions,
    WorkspaceSeed,
    WorkspaceSeedPolicy,
    WorkerRunOptions,
    MainToWorkerMessage,
    WorkerToMainMessage,
} from 'emception';
import { ToolchainPreset } from 'emception';
import {
    BuildConfigError,
    CanvasUnavailableError,
    CrossOriginIsolationError,
    EmceptionError,
    RuntimeFeatureUnavailableError,
    TestFailureError,
    TimeoutError,
    WorkspaceConflictError,
} from 'emception/errors';
import { expectAssignable, expectError, expectType } from 'tsd';

// ── Error hierarchy ──────────────────────────────────────────────────────────

expectAssignable<Error>(new EmceptionError('msg'));
expectAssignable<EmceptionError>(new TimeoutError('timeout'));
expectAssignable<EmceptionError>(new WorkspaceConflictError('conflict'));
expectAssignable<EmceptionError>(new TestFailureError('fail'));
expectAssignable<EmceptionError>(new BuildConfigError('bad build'));
expectAssignable<EmceptionError>(new RuntimeFeatureUnavailableError('no feature'));
expectAssignable<RuntimeFeatureUnavailableError>(new CrossOriginIsolationError('no coi'));
expectAssignable<RuntimeFeatureUnavailableError>(new CanvasUnavailableError('no canvas'));

// ── FileEntry ────────────────────────────────────────────────────────────────

const fe: FileEntry = { content: 'hello' };
expectType<string | Uint8Array>(fe.content);
expectType<'public' | 'hidden' | 'solution' | undefined>(fe.visibility);
expectType<boolean | undefined>(fe.readonly);
expectType<boolean | undefined>(fe.executable);

// shorthand string is assignable as a WorkspaceSeed value
const seed: WorkspaceSeed = {
    'main.cpp': 'int main() {}',
    'helper.h': { content: '#pragma once', visibility: 'hidden' },
};
expectAssignable<WorkspaceSeed>(seed);

// ── WorkspaceBuildConfig ──────────────────────────────────────────────────────

const build: WorkspaceBuildConfig = {
    toolchain: ToolchainPreset.CPP,
    compiler: 'em++',
    flags: ['-std=c++20', '-O2'],
    ldflags: ['-sEXIT_RUNTIME=1'],
};
expectAssignable<WorkspaceBuildConfig>(build);

// compiler must be one of the allowed literals
expectError<NativeBuildConfig['compiler']>('gcc');

// ── WorkspaceOptions ─────────────────────────────────────────────────────────

const opts: WorkspaceOptions = { name: 'lesson-01' };
expectAssignable<WorkspaceOptions>(opts);
expectType<WorkspaceSeedPolicy | undefined>(opts.seedPolicy);

// ── RunOptions ───────────────────────────────────────────────────────────────

const runOpts: RunOptions = {};
expectType<string | undefined>(runOpts.workspace);
expectType<number | undefined>(runOpts.timeoutMs);
expectType<AbortSignal | undefined>(runOpts.signal);
expectType<(() => void) | undefined>(runOpts.onProgramStart);
expectAssignable<RunOptions>({ onProgramStart: () => undefined });
expectError<RunOptions>({ onProgramStart: 'now' });

expectAssignable<WorkerRunOptions>({ stdinBytes: new Uint8Array([0, 255]) });
expectAssignable<WorkerRunOptions>({ stdinMode: 'raw' });
expectError<WorkerRunOptions>({ stdinMode: 'guess' });
expectError<WorkerRunOptions>({ stdinBytes: 'text' });
expectAssignable<MainToWorkerMessage>({ type: 'run', id: 1, tool: 'wasi-run', argv: [],
    options: { stdinBytes: new Uint8Array() } });
expectAssignable<WorkerToMainMessage>({ type: 'runError', id: 1, error: 'Input unavailable',
    name: 'CrossOriginIsolationError' });
expectError<WorkerToMainMessage>({ type: 'runError', id: 1, error: 'Input unavailable', name: 'Success' });

const compileOpts: CompileOptions = {};
expectAssignable<CompileOptions>(runOpts);
expectAssignable<CompileOptions>({ onProgramStart: () => undefined });
expectType<((phase: 'compile' | 'link' | 'run') => void) | undefined>(compileOpts.onPhase);
expectAssignable<CompileOptions>({ onPhase: (phase) => {
    expectType<'compile' | 'link' | 'run'>(phase);
} });
const invalidCompileObserver = (phase: 'write') => phase;
expectError<CompileOptions>({ onPhase: invalidCompileObserver });

// ── ToolResult ───────────────────────────────────────────────────────────────

declare const result: ToolResult;
expectType<number>(result.exitCode);
expectType<string>(result.stdout);
expectType<string>(result.stderr);
expectType<number>(result.durationMs);
expectType<boolean>(result.timedOut);
expectType<string | undefined>(result.signal);
expectType<'compile' | 'link' | 'run' | undefined>(result.phase);
expectAssignable<ToolResult>({ exitCode: 0, stdout: '', stderr: '', durationMs: 0, timedOut: false });
expectAssignable<ToolResult>({ exitCode: 1, stdout: '', stderr: '', durationMs: 1, timedOut: false, phase: 'compile' });
expectError<ToolResult['phase']>('unknown');

// ── TestCase discriminated union ──────────────────────────────────────────────

const stdioCase: TestCase = {
    kind: 'stdio',
    expectedStdout: 'Hello',
};
expectAssignable<TestCase>(stdioCase);

const customCase: TestCase = {
    kind: 'custom',
    run: async (): Promise<TestCaseResult> => ({
        name: 'my test',
        passed: true,
        durationMs: 0,
    }),
};
expectAssignable<TestCase>(customCase);

// ── TestPlan ──────────────────────────────────────────────────────────────────

const plan: TestPlan = {
    cases: [stdioCase],
    redactHidden: true,
};
expectAssignable<TestPlan>(plan);

// ── TestReport ────────────────────────────────────────────────────────────────

declare const report: TestReport;
expectType<number>(report.passed);
expectType<number>(report.failed);
expectType<number>(report.totalDurationMs);
expectType<TestCaseResult[]>(report.cases);

// ── WorkspaceAPI ──────────────────────────────────────────────────────────────

declare const wsApi: WorkspaceAPI;
expectType<() => Promise<string[]>>(wsApi.list);
expectType<(name: string) => Promise<void>>(wsApi.switch);
expectType<() => Promise<Blob>>(wsApi.exportZip);

// ── EmceptionAPI ──────────────────────────────────────────────────────────────

declare const em: EmceptionAPI;
expectAssignable<WorkspaceAPI>(em.workspace);
expectType<() => void>(em.dispose);
