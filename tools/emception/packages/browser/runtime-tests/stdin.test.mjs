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
const report = { candidateOnly: true, passed: false, observations: [],
  manifestHash: await digest(resolve(assets, 'manifest.json')),
  sdkHashes: Object.fromEntries(await Promise.all(['createEmception.js', 'worker-client.js', 'worker-entry.js']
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
