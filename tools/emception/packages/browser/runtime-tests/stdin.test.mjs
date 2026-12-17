import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const assets = await realpath(resolve(root, '../../artifacts/toolchain/release/cdn'));
const evidenceRoot = resolve(root, 'test-results/stdin');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const output = resolve(evidence, 'runtime');
const digest = async file => createHash('sha256').update(await readFile(file)).digest('hex');
const report = { candidateOnly: true, passed: false, observations: [], executionObservations: [], lifecycleObservations: [], shellLifecycleObservations: [],
  manifestHash: await digest(resolve(assets, 'manifest.json')),
  ttyHash: await digest(resolve(root, '../xterm/dist/bridge.js')),
  sdkHashes: Object.fromEntries(await Promise.all(['createEmception.js', 'worker-client.js', 'worker-entry.js', 'boot.js', 'shell.js']
    .map(async file => [file, await digest(resolve(root, 'dist', file))]))), errors: [] };
const persist = () => writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
await persist();

await build({
  configFile: false, root, base: '/runtime/', publicDir: false,
  plugins: [{ name: 'independent-public-sdk', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'Independent proof imported product code');
  } }],
  build: { outDir: output, target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, 'stdin-entry.mjs'), formats: ['es'], fileName: () => 'stdin.js' } },
  worker: { format: 'es' },
});

const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname === '/isolated' || pathname === '/plain') {
      if (pathname === '/isolated') {
        response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
        response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      }
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>SDK input proof</title><body><main>SDK input proof</main></body></html>');
      return;
    }
    const prefix = ['/runtime/', '/cdn/'].find(value => pathname.startsWith(value));
    if (!prefix) { response.writeHead(404).end(); return; }
    const directory = prefix === '/runtime/' ? output : assets;
    const path = await realpath(resolve(directory, decodeURIComponent(pathname.slice(prefix.length))));
    if (!path.startsWith(directory + sep)) { response.writeHead(403).end(); return; }
    response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    response.setHeader('Content-Type', ({ '.js': 'text/javascript', '.mjs': 'text/javascript',
      '.json': 'application/json', '.wasm': 'application/wasm' })[extname(path)] ?? 'application/octet-stream');
    response.end(await readFile(path));
  } catch { response.writeHead(404).end(); }
});

test('EMC-STDIN-BROWSER: actual public SDK preserves batch input and interactive capability boundaries', { timeout: 600_000 }, async () => {
  let browser;
  try {
    await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    browser = await chromium.launch({ channel: process.env.EMCEPTION_BROWSER_CHANNEL ?? 'chrome',
      headless: true, chromiumSandbox: process.getuid?.() !== 0, args: ['--disable-dev-shm-usage'] });
    for (const isolated of [false, true]) {
      const memory = await readFile('/proc/meminfo', 'utf8');
      assert.ok(Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]) > 2 * 1024 * 1024, 'Insufficient OS memory headroom');
      const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
      try {
        await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
        const page = await context.newPage();
        const workers = new Set();
        page.on('worker', worker => { workers.add(worker); worker.on('close', () => workers.delete(worker)); });
        page.on('pageerror', error => report.errors.push(error.message));
        await page.goto(`${origin}/${isolated ? 'isolated' : 'plain'}`);
        assert.equal(await page.evaluate(() => crossOriginIsolated), isolated);
        const boot = await page.evaluate(async () => {
          const { createEmception, ToolchainPreset } = await import('/runtime/stdin.js');
          window.em = await createEmception({ tty: 'none', manifestUrl: '/cdn/manifest.json' });
          const fixtures = {
            echo: '#include <stdio.h>\nint main(){fputs("input> ",stdout);fflush(stdout);int c;while((c=getchar())!=EOF)printf("%u,",(unsigned)c);printf("EOF=%d\\n",getchar());return 0;}',
            wrong: '#include <stdio.h>\nint main(){int x;if(scanf("%d",&x)!=1)return 2;puts("0");return 0;}',
            correct: '#include <stdio.h>\nint main(){int x;if(scanf("%d",&x)!=1)return 2;printf("%d\\n",x*2);return 0;}',
          };
          const results = [];
          for (const [name, source] of Object.entries(fixtures)) {
            const sourcePath = `/home/user/${name}.c`;
            await window.em.workspace.writeFile(sourcePath, source);
            results.push(await window.em.compileAndRun(undefined, { stdin: name === 'echo' ? '' : '4',
              build: { toolchain: ToolchainPreset.C, sources: [sourcePath], output: `/home/user/${name}.wasm` } }));
          }
          window.echoWasm = await window.em.workspace.readFile('/home/user/echo.wasm');
          return results;
        });
        assert.deepEqual(boot.map(result => [result.phase, result.exitCode, result.stdout]),
          [['run', 0, 'input> EOF=-1\n'], ['run', 0, '0\n'], ['run', 0, '8\n']]);
        const cases = [
          { id: 'EMC-STDIN-UTF8', input: 'Ol\u00e1 \ud83d\ude42', output: 'input> 79,108,195,161,32,240,159,153,130,EOF=-1\n' },
          { id: 'EMC-STDIN-BINARY', bytes: [0, 255, 13, 10], output: 'input> 0,255,13,10,EOF=-1\n' },
          { id: 'EMC-STDIN-EMPTY', input: '', output: 'input> EOF=-1\n' },
          { id: 'EMC-STDIN-NONE', input: 'none', output: 'input> EOF=-1\n' },
          { id: 'EMC-STDIN-OMITTED', output: 'input> EOF=-1\n' },
          { id: 'EMC-STDIN-LARGE', input: 'x'.repeat(5000), output: `input> ${'120,'.repeat(5000)}EOF=-1\n` },
          { id: 'EMC-STDIN-WRONG', program: 'wrong', input: '4', output: '0\n' },
          { id: 'EMC-STDIN-CORRECT', program: 'correct', input: '4', output: '8\n' },
        ];
        for (const fixture of cases) {
          const result = await page.evaluate(async current => window.em.run('wasi-run', [`/home/user/${current.program ?? 'echo'}.wasm`], {
            stdin: current.bytes ? Uint8Array.from(current.bytes) : current.input,
          }), fixture);
          assert.equal(result.exitCode, 0, `${fixture.id} exit`);
          assert.equal(result.stdout, fixture.output, `${fixture.id} output`);
          assert.equal(result.stderr, '', `${fixture.id} stderr`);
          report.observations.push({ id: fixture.id, isolated, exitCode: result.exitCode, passed: true });
        }
        if (!isolated) {
          const nativeCases = [
            { id: 'EMC-EXEC-NATIVE-C-MISSING', language: 'c', phase: 'run', exitCode: 1, starts: 0, stdout: '', stderr: 'Unsupported WASI import:',
              source: 'extern int missing_native_symbol(int); int twice(int x){return missing_native_symbol(x);} int main(){return twice(0);}' },
            { id: 'EMC-EXEC-NATIVE-CPP-MISSING', language: 'cpp', phase: 'run', exitCode: 1, starts: 0, stdout: '', stderr: 'Unsupported WASI import:',
              source: 'extern int missing_native_symbol(int); int twice(int x){return missing_native_symbol(x);} int main(){return twice(0);}' },
            { id: 'EMC-EXEC-NATIVE-CPP-STREAMS', language: 'cpp', phase: 'run', exitCode: 0, starts: 1, stdout: '8\n', stderr: '',
              source: '#include <iostream>\nint main(){int x=0;std::cin>>x;std::cout<<x*2<<"\\n";return 0;}' },
            { id: 'EMC-EXEC-NATIVE-CTOR-EXIT', language: 'c', phase: 'run', exitCode: 7, starts: 1, stdout: '', stderr: '',
              source: '#include <stdlib.h>\n__attribute__((constructor)) void before(){exit(7);} int main(){return 0;}' },
            { id: 'EMC-EXEC-NATIVE-CTOR-TRAP', language: 'c', phase: 'run', exitCode: 1, starts: 1, stdout: '', stderr: 'unreachable',
              source: '__attribute__((constructor)) void before(){__builtin_trap();} int main(){return 0;}' },
            { id: 'EMC-EXEC-NATIVE-ABORT', language: 'c', phase: 'run', exitCode: 1, starts: 1, stdout: '', stderr: 'Native code called abort()',
              source: '#include <stdlib.h>\nint main(){abort();return 0;}' },
            { id: 'EMC-EXEC-NATIVE-TIMEZONE', language: 'c', phase: 'run', starts: 1, error: 'Timezone initialization is unavailable',
              source: 'void tzset(void); int main(){tzset();return 0;}' },
            { id: 'EMC-EXEC-NATIVE-COMPILE', language: 'c', phase: 'compile', starts: 0,
              source: 'int main( invalid syntax' },
            { id: 'EMC-EXEC-NATIVE-LINK', language: 'c', phase: 'link', starts: 0,
              source: 'int another_function(){return 0;}' },
          ];
          for (const fixture of nativeCases) {
            const observation = await page.evaluate(async current => {
              const { ToolchainPreset } = await import('/runtime/stdin.js');
              const sourcePath = `/home/user/execution.${current.language === 'c' ? 'c' : 'cpp'}`;
              await window.em.workspace.writeFile(sourcePath, current.source);
              const events = [];
              let result;
              let error;
              try { result = await window.em.compileAndRun(undefined, {
                stdin: '4', build: { toolchain: current.language === 'c' ? ToolchainPreset.C : ToolchainPreset.CPP,
                  sources: [sourcePath], output: '/home/user/execution.wasm' },
                onPhase: phase => events.push(phase), onProgramStart: () => events.push('program-start'),
              }); } catch (cause) {
                error = cause instanceof Error ? { name: cause.name, message: cause.message }
                  : { name: 'UnknownThrownValue', message: String(cause) };
              }
              const bytes = await window.em.workspace.readFile('/home/user/execution.wasm');
              const imports = bytes ? WebAssembly.Module.imports(await WebAssembly.compile(bytes)) : [];
              return { result, error, events, imports };
            }, fixture);
            const { result, events } = observation;
            report.lastNativeObservation = { id: fixture.id, ...observation };
            await persist();
            const phases = fixture.phase === 'compile' ? ['compile'] : fixture.phase === 'link' ? ['compile', 'link'] : ['compile', 'link', 'run'];
            assert.deepEqual(events, [...phases, ...(fixture.starts ? ['program-start'] : [])], fixture.id);
            if (fixture.error) {
              assert.equal(result, undefined, 'Unavailable SDK capability produced a program result');
              assert.equal(observation.error?.name, 'EmceptionError', fixture.id);
              assert.ok(observation.error?.message.includes(fixture.error), fixture.id);
              report.executionObservations.push({ id: fixture.id, error: observation.error, events, passed: true });
              await persist();
              continue;
            }
            assert.equal(observation.error, undefined, fixture.id);
            assert.equal(result.phase, fixture.phase, fixture.id);
            assert.equal(result.timedOut, false, fixture.id);
            if (fixture.exitCode === undefined) assert.notEqual(result.exitCode, 0, fixture.id);
            else assert.equal(result.exitCode, fixture.exitCode, fixture.id);
            if (fixture.stdout !== undefined) assert.equal(result.stdout, fixture.stdout, fixture.id);
            if (fixture.stderr === '') assert.equal(result.stderr, '', fixture.id);
            else if (fixture.stderr) assert.ok(result.stderr.includes(fixture.stderr), fixture.id);
            report.executionObservations.push({ id: fixture.id, phase: result.phase, exitCode: result.exitCode, events, passed: true });
            await persist();
          }
        }
        if (isolated) {
          const compiled = await page.evaluate(async () => {
            const { ToolchainPreset } = await import('/runtime/stdin.js');
            await window.em.workspace.writeFile('/home/user/lifetime.c',
              '#include <stdio.h>\nvoid tzset(void); int main(){int c=getchar();if(c==69)tzset();printf("byte=%d\\n",c);return c==78?7:0;}');
            const result = await window.em.compileAndRun(undefined, { stdin: 'A', build: {
              toolchain: ToolchainPreset.C, sources: ['/home/user/lifetime.c'], output: '/home/user/lifetime.wasm',
            } });
            window.lifetimeWasm = await window.em.workspace.readFile('/home/user/lifetime.wasm');
            return result;
          });
          assert.equal(compiled.stdout, 'byte=65\n');
          assert.equal(compiled.exitCode, 0);
        }
        const startInteractive = () => page.evaluate(() => {
          window.inputRequested = false;
          window.pending = window.em.run('wasi-run', ['/home/user/echo.wasm'], { stdin: () => {
            window.inputRequested = true;
            return new Promise(resolve => { window.feedInput = resolve; });
          } }).then(result => ({ result }), error => ({ error: { name: error.name, message: error.message } }));
        });
        await startInteractive();
        if (!isolated) {
          const outcome = await page.evaluate(() => window.pending);
          assert.equal(outcome.error?.name, 'CrossOriginIsolationError');
          assert.equal(await page.evaluate(() => window.inputRequested), false);
          report.observations.push({ id: 'EMC-STDIN-INTERACTIVE-UNAVAILABLE', isolated, passed: true });
        } else {
          await page.waitForFunction(() => window.inputRequested);
          await page.evaluate(() => { window.inputRequested = false; window.feedInput(65); });
          await page.waitForFunction(() => window.inputRequested);
          await page.evaluate(() => window.feedInput(null));
          const outcome = await page.evaluate(() => window.pending);
          assert.equal(outcome.result?.stdout, 'input> 65,EOF=-1\n');
          assert.equal(outcome.result?.exitCode, 0);
          report.observations.push({ id: 'EMC-STDIN-INTERACTIVE-BYTES', isolated, passed: true });
          await startInteractive();
          await page.waitForFunction(() => window.inputRequested);
          await page.evaluate(() => window.em.dispose());
          const cancelled = await page.evaluate(() => window.pending);
          assert.ok(cancelled.error, 'disposed interactive run reported success');
          report.observations.push({ id: 'EMC-STDIN-INTERACTIVE-DISPOSE', isolated, passed: true });
        }
        await page.evaluate(() => window.em.dispose());
        if (isolated) {
          await page.evaluate(async () => {
            const { Terminal, bootInWorker } = await import('/runtime/stdin.js');
            const container = document.createElement('div');
            document.body.append(container);
            window.terminal = new Terminal({ rows: 8, cols: 60 });
            window.terminal.open(container);
            window.ttyRuntime = await bootInWorker('/cdn/manifest.json', window.terminal);
            await window.ttyRuntime.client.writeFile('/home/user/echo.wasm', window.echoWasm);
            await window.ttyRuntime.client.writeFile('/home/user/lifetime.wasm', window.lifetimeWasm);
            let reads = 0;
            window.ttyPending = window.ttyRuntime.client.run('wasi-run', ['wasi-run', '/home/user/echo.wasm'], {
              stdin: () => reads++ < 2 ? window.ttyRuntime.tty.readByteExclusive() : null,
            });
          });
          try {
            await page.waitForFunction(() => window.ttyRuntime.tty.isExclusiveStdin);
            await page.evaluate(() => window.terminal.input('A\r', true));
            const result = await page.evaluate(() => window.ttyPending);
            assert.equal(result.stdout, 'input> 65,10,EOF=-1\n');
            assert.equal(result.exitCode, 0);
            assert.equal(await page.evaluate(() => window.ttyRuntime.tty.isExclusiveStdin), false);
            report.observations.push({ id: 'EMC-STDIN-IDE-TERMINAL', isolated, passed: true });
            const lifetimeCases = [
              { id: 'EMC-LIFE-INPUT-RETURN', byte: 65, exitCode: 0 },
              { id: 'EMC-LIFE-INPUT-REPEAT', byte: 66, exitCode: 0 },
              { id: 'EMC-LIFE-INPUT-NONZERO', byte: 78, exitCode: 7 },
              { id: 'EMC-LIFE-INPUT-ERROR', byte: 69, error: 'Timezone initialization is unavailable' },
              { id: 'EMC-LIFE-INPUT-RECOVERY', byte: 67, exitCode: 0 },
            ];
            const startLifetimeRun = () => page.evaluate(() => {
              window.lifetimeReads = 0;
              window.ttyPending = window.ttyRuntime.client.run('wasi-run', ['wasi-run', '/home/user/lifetime.wasm'], {
                stdin: () => { window.lifetimeReads++; return window.ttyRuntime.tty.readByteExclusive(); },
              }).then(result => ({ result }), error => ({ error: { name: error.name, message: error.message } }));
            });
            for (const fixture of lifetimeCases) {
              await startLifetimeRun();
              await page.waitForFunction(() => window.ttyRuntime.tty.isExclusiveStdin && window.lifetimeReads > 0);
              await page.evaluate(byte => window.terminal.input(String.fromCharCode(byte), true), fixture.byte);
              const observed = await page.evaluate(async () => ({ ...await window.ttyPending,
                reads: window.lifetimeReads, exclusive: window.ttyRuntime.tty.isExclusiveStdin }));
              report.lastLifecycleObservation = { id: fixture.id, ...observed };
              await persist();
              assert.ok(observed.reads >= 2, 'Native program did not finish with a prefetched reader pending');
              assert.equal(observed.exclusive, false, fixture.id);
              if (fixture.error) {
                assert.equal(observed.result, undefined);
                assert.equal(observed.error?.name, 'EmceptionError');
                assert.ok(observed.error.message.includes(fixture.error));
              } else {
                assert.equal(observed.error, undefined, fixture.id);
                assert.equal(observed.result.exitCode, fixture.exitCode, fixture.id);
                assert.equal(observed.result.stdout, `byte=${fixture.byte}\n`, fixture.id);
                assert.equal(observed.result.stderr, '', fixture.id);
              }
              report.lifecycleObservations.push({ id: fixture.id, passed: true, ...observed });
            }
            await page.evaluate(() => window.terminal.input('echo EMC_INPUT_HANDOFF\r', true));
            await page.waitForFunction(() => {
              const buffer = window.terminal.buffer.active;
              return Array.from({ length: buffer.length }, (_, i) => buffer.getLine(i)?.translateToString(true))
                .some(line => line === 'EMC_INPUT_HANDOFF');
            });
            report.lifecycleObservations.push({ id: 'EMC-LIFE-INPUT-SHELL-RETURN', passed: true });
            await startLifetimeRun();
            await page.waitForFunction(() => window.ttyRuntime.tty.isExclusiveStdin && window.lifetimeReads > 0);
            await page.evaluate(() => window.ttyRuntime.client.terminate());
            const stopped = await page.evaluate(() => window.ttyPending);
            assert.ok(stopped.error, 'Disposed native run fabricated a result');
            assert.equal(stopped.result, undefined);
            assert.equal(await page.evaluate(() => window.ttyRuntime.tty.isExclusiveStdin), false);
            report.lifecycleObservations.push({ id: 'EMC-LIFE-INPUT-TERMINATE', passed: true });
            const legacyShell = await page.evaluate(async () => {
              const { boot } = await import('/runtime/stdin.js');
              const runtime = await boot('/cdn/manifest.json', window.terminal);
              runtime.tty.dispose();
              await new Promise(resolve => setTimeout(resolve, 25));
              window.terminal.writeln('HOST_TERMINAL_RETAINED');
              return { normal: runtime.tty.readByte(), exclusive: runtime.tty.readByteExclusive(), responsive: true };
            });
            assert.deepEqual(legacyShell, { normal: -1, exclusive: -1, responsive: true });
            report.shellLifecycleObservations.push({ id: 'EMC-LIFE-SHELL-EOF', passed: true, ...legacyShell });
          } finally {
            await page.evaluate(() => { window.ttyRuntime.client.terminate(); window.terminal.dispose(); });
          }
        }
        const deadline = Date.now() + 5000;
        while (workers.size && Date.now() < deadline) await page.waitForTimeout(25);
        assert.equal(workers.size, 0, 'Owned SDK worker survived disposal');
        await persist();
        console.log(`SDK stdin ${isolated ? 'isolated' : 'plain'} controls passed`);
      } finally { await context.close(); }
    }
    assert.equal(report.observations.length, 20, 'All original input controls must execute');
    assert.equal(report.executionObservations.length, 9, 'All native execution controls must execute');
    assert.equal(report.lifecycleObservations.length, 7, 'All input-lifetime controls must execute');
    assert.equal(report.shellLifecycleObservations.length, 1, 'Main-thread shell disposal must keep the document responsive');
    assert.deepEqual(report.errors, []);
    report.passed = true;
  } catch (error) {
    report.failure = error instanceof Error ? error.message : String(error);
    throw error;
  } finally {
    try { await browser?.close(); } finally {
      if (server.listening) await new Promise((done, reject) => server.close(error => error ? reject(error) : done()));
      await persist();
      console.log(`SDK stdin evidence: ${evidence}`);
    }
  }
});
