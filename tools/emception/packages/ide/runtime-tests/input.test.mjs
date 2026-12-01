import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, resolve, sep } from 'node:path';
import test from 'node:test';
import ts from 'typescript';
import { chromium, expect } from '@playwright/test';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const assets = await realpath(resolve(root, '../../artifacts/toolchain/release/cdn'));
const require = createRequire(resolve(root, 'package.json'));
const monacoRequire = createRequire(require.resolve('@monaco-editor/react'));
const monaco = resolve(monacoRequire.resolve('monaco-editor'), '../..');
const evidenceRoot = resolve(root, 'test-results/input');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const output = resolve(evidence, 'runtime');
const digest = async file => createHash('sha256').update(await readFile(file)).digest('hex');
const report = { candidateOnly: true, passed: false, observations: [], errors: [],
  workerSnapshots: [], closedContexts: [],
  harnessHash: await digest(import.meta.filename),
  entryHash: await digest(resolve(import.meta.dirname, 'input-entry.tsx')),
  manifestHash: await digest(resolve(assets, 'manifest.json')),
  sdkHashes: Object.fromEntries(await Promise.all([
    ['ide', resolve(root, 'dist/components/Ide.js')],
    ['input', resolve(root, 'dist/components/ide-terminal.js')],
    ['workspace', resolve(root, 'dist/components/ide-workspace-state.js')],
    ['tty', resolve(root, '../xterm/dist/bridge.js')],
    ['boot', resolve(root, '../browser/dist/boot.js')],
    ['client', resolve(root, '../browser/dist/worker-client.js')],
    ['shell', resolve(root, '../browser/dist/shell.js')],
  ].map(async ([key, path]) => [key, await digest(path)]))),
  sourceHashes: Object.fromEntries(await Promise.all([
    ['ide', resolve(root, 'src/components/Ide.tsx')],
    ['tty', resolve(root, '../xterm/src/bridge.ts')],
    ['boot', resolve(root, '../browser/src/boot.ts')],
  ].map(async ([key, path]) => [key, await digest(path)]))) };
const persist = () => writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
await persist();

async function editorWorkerModule(bootstrap, origin) {
  const urls = new Set();
  const strings = node => {
    if (ts.isStringLiteral(node)) urls.add(node.text);
    ts.forEachChild(node, strings);
  };
  const visit = node => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'importScripts') {
      for (const argument of node.arguments) strings(argument);
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile('worker-bootstrap.js', bootstrap, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS));
  assert.equal(urls.size, 1, 'Host worker must import one identifiable installed module');
  const url = new URL([...urls][0]);
  assert.equal(url.origin, origin, 'Host worker must use the local fixture origin');
  assert.ok(url.pathname.startsWith('/monaco/'), 'Unknown host worker owner');
  const file = await realpath(resolve(monaco, decodeURIComponent(url.pathname.slice('/monaco/'.length))));
  assert.ok(file.startsWith(monaco + sep), 'Host worker must belong to the installed Monaco dependency');
  return { modulePath: url.pathname, moduleHash: await digest(file) };
}

await build({ configFile: false, root, base: '/runtime/', publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  resolve: { dedupe: ['react', 'react-dom'] },
  plugins: [{ name: 'independent-built-ide', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'IDE proof imported product code');
    assert.ok(!/packages[\\/](?:core|browser|xterm|ide)[\\/]src[\\/].*\.(?:ts|tsx|js|mjs)$/.test(id), 'IDE proof bypassed public built packages');
  } }],
  build: { outDir: output, target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, 'input-entry.tsx'), formats: ['es'], fileName: () => 'input.js' } },
  worker: { format: 'es' },
});

const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>Independent IDE input proof</title><head><link rel="stylesheet" href="/runtime/emception-ide.css"></head><body></body></html>');
      return;
    }
    if (pathname === '/favicon.ico') { response.writeHead(204).end(); return; }
    const prefix = ['/runtime/', '/cdn/', '/monaco/'].find(value => pathname.startsWith(value));
    if (!prefix) { response.writeHead(404).end(); return; }
    const directory = prefix === '/runtime/' ? output : prefix === '/cdn/' ? assets : monaco;
    const path = await realpath(resolve(directory, decodeURIComponent(pathname.slice(prefix.length))));
    if (!path.startsWith(directory + sep)) { response.writeHead(403).end(); return; }
    response.setHeader('Content-Type', ({ '.js': 'text/javascript', '.mjs': 'text/javascript',
      '.json': 'application/json', '.css': 'text/css', '.ttf': 'font/ttf', '.wasm': 'application/wasm' })[extname(path)] ?? 'application/octet-stream');
    response.end(await readFile(path));
  } catch { response.writeHead(404).end(); }
});

const program = '#include <stdio.h>\nint main(){\nchar line[64];\nputs("IDE_PROMPT");\nfflush(stdout);\nif(fgets(line,sizeof line,stdin)){printf("IDE_GOT:%s",line);}\nreturn 0;\n}';
const expectedIDs = ['SHELL', 'STDIN', 'BLANK', 'REPEAT', 'STOP', 'RECOVERY', 'UNMOUNT', 'RESTORE', 'INJECTED'].map(id => `EMC-LIFE-IDE-${id}`);

test('EMC-LIFE-IDE: shell-to-program input and owned terminal lifecycle', { timeout: 600_000 }, async () => {
  let browser;
  let page;
  try {
    await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    browser = await chromium.launch({ channel: process.env.EMCEPTION_BROWSER_CHANNEL ?? 'chrome', headless: true,
      chromiumSandbox: process.getuid?.() !== 0, args: ['--disable-dev-shm-usage'] });
    const workers = new Set();
    for (const injected of [false, true]) {
      const memory = await readFile('/proc/meminfo', 'utf8');
      assert.ok(Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]) > 2 * 1024 * 1024, 'Insufficient OS memory headroom');
      const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false, viewport: { width: 1440, height: 1000 } });
      try {
        await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
        page = await context.newPage();
        page.on('worker', worker => { workers.add(worker); worker.on('close', () => workers.delete(worker)); });
        page.on('pageerror', error => report.errors.push(error.message));
        const runtimeWorkers = async phase => {
          const snapshot = [];
          for (const worker of workers) {
            const url = worker.url();
            const name = await worker.evaluate(() => self.name);
            if (/\/worker-entry-[^/]+\.js$/.test(url)) {
              assert.ok(name === 'emception-toolchain' || name === 'emception-toolchain-headless', 'Unexpected SDK worker identity');
              snapshot.push({ url, name, owner: 'sdk' });
            } else {
              assert.ok(url.startsWith(`blob:${origin}/`), `Unclassified IDE worker: ${url}`);
              const bootstrap = await page.evaluate(async current => (await fetch(current)).text(), url);
              const editorModule = await editorWorkerModule(bootstrap, origin);
              snapshot.push({ url, name, owner: 'monaco', ...editorModule, bootstrapHash: createHash('sha256').update(bootstrap).digest('hex') });
            }
          }
          report.workerSnapshots.push({ phase, injected, workers: snapshot });
          assert.ok(snapshot.filter(worker => worker.owner === 'monaco').length <= 1, 'Unexpected editor worker duplication');
          await persist();
          return snapshot.filter(worker => worker.owner === 'sdk').length;
        };
        await page.goto(origin);
        await page.evaluate(async current => {
          const { mountIDE } = await import('/runtime/input.js');
          window.proof = await mountIDE(current);
        }, injected);
        await expect(page.getByTestId('status')).toHaveText('Ready', { timeout: 120_000 });
        await expect(page.locator('.monaco-editor').first()).toBeVisible({ timeout: 30_000 });
        assert.equal(await runtimeWorkers('ready'), 1, 'IDE must have exactly one toolchain owner');
        const terminal = page.getByTestId('terminal');
        const input = page.locator('textarea[aria-label="Terminal input"]');
        const replaceSource = async source => {
          const editor = page.locator('.monaco-editor').first();
          await editor.click({ position: { x: 160, y: 70 } });
          await page.keyboard.press('Control+Home');
          await page.keyboard.press('Control+A');
          await page.keyboard.insertText(source);
          await expect.poll(() => page.evaluate(() => window.monaco.editor.getEditors().find(editor => editor.hasTextFocus())?.getModel()?.getValue())).toBe(source);
        };
        const start = async () => {
          await page.getByTestId('compile-button').click();
          await expect(terminal).toContainText('IDE_PROMPT', { timeout: 120_000 });
        };
        const answer = async value => {
          await input.focus();
          if (value) await page.keyboard.type(value);
          await page.keyboard.press('Enter');
          await expect.poll(async () => (await terminal.textContent()).replaceAll('\r\n', '\n'), { timeout: 30_000 }).toContain(`IDE_GOT:${value}\n`);
          await expect(page.getByTestId('compile-button')).toBeEnabled();
        };
        const observed = async id => { report.observations.push({ id: `EMC-LIFE-IDE-${id}`, passed: true }); await persist(); };
        const assertUnmounted = async () => {
          await expect.poll(() => page.evaluate(() => ['monaco', '__xterm__', '__emception_api__', '__emception_filesRef__', '__setFileContent']
            .filter(key => window[key] !== undefined))).toEqual([]);
        };
        if (!injected) {
          await input.focus();
          await page.keyboard.type('echo SHELL_COMPATIBILITY');
          await page.keyboard.press('Enter');
          await expect.poll(async () => ((await terminal.textContent())?.match(/SHELL_COMPATIBILITY/g) ?? []).length).toBe(2);
          await observed('SHELL');
        }
        await replaceSource(program);
        await start();
        await answer('compatibility');
        if (!injected) {
          await observed('STDIN');
          await page.screenshot({ path: resolve(evidence, 'desktop.png') });
          await start();
          await answer('');
          await start();
          await answer('  ');
          await observed('BLANK');
          for (const value of ['first-run', 'second-run']) { await start(); await answer(value); }
          await observed('REPEAT');
          await start();
          await page.getByTestId('stop-button').click();
          await expect(page.getByTestId('status')).toHaveText('Ready', { timeout: 120_000 });
          assert.equal(await runtimeWorkers('after-stop'), 1, 'Stop must replace, not duplicate, the owned toolchain');
          await start();
          await answer('after-stop');
          await observed('STOP');
          await replaceSource('int main(){return BROKEN_COMPATIBILITY;}');
          await page.getByTestId('compile-button').click();
          await expect(page.getByTestId('status')).toContainText('Compilation failed', { timeout: 120_000 });
          await replaceSource('#include <stdio.h>\nint main(){puts("IDE_RECOVERED");return 0;}');
          await page.getByTestId('compile-button').click();
          await expect(terminal).toContainText('IDE_RECOVERED', { timeout: 120_000 });
          await expect(page.getByTestId('compile-button')).toBeEnabled();
          await observed('RECOVERY');
          await page.setViewportSize({ width: 390, height: 844 });
          await page.screenshot({ path: resolve(evidence, 'mobile.png') });
          report.mobileLayout = await page.evaluate(() => ({ width: innerWidth, contentWidth: document.documentElement.scrollWidth }));
          await page.evaluate(() => window.proof.unmount());
          await expect.poll(() => [...workers].filter(worker => /\/worker-entry-[^/]+\.js$/.test(worker.url())).length).toBe(0);
          assert.equal(await runtimeWorkers('unmounted'), 0);
          await assertUnmounted();
          await observed('UNMOUNT');
          await page.setViewportSize({ width: 1440, height: 1000 });
          await page.evaluate(async () => {
            const { mountIDE } = await import('/runtime/input.js');
            window.proof = await mountIDE(false);
          });
          await expect(page.getByTestId('status')).toHaveText('Ready', { timeout: 120_000 });
          await expect.poll(() => page.evaluate(() => window.monaco.editor.getModels().some(model => model.getValue().includes('IDE_RECOVERED')))).toBe(true);
          await page.evaluate(() => window.proof.unmount());
          await expect.poll(() => [...workers].filter(worker => /\/worker-entry-[^/]+\.js$/.test(worker.url())).length).toBe(0);
          assert.equal(await runtimeWorkers('restored-unmounted'), 0);
          await assertUnmounted();
          await observed('RESTORE');
        } else {
          await page.evaluate(() => window.proof.unmount());
          assert.equal(await runtimeWorkers('injected-unmounted'), 1, 'The injected runtime belongs to the caller');
          await assertUnmounted();
          const result = await page.evaluate(() => window.proof.api.run('wasi-run', ['/home/user/cpp-terminal/main.wasm'], { stdin: 'caller-owned\n' }));
          assert.equal(result.exitCode, 0);
          assert.equal(result.stdout, 'IDE_PROMPT\nIDE_GOT:caller-owned\n');
          await page.evaluate(() => window.proof.api.dispose());
          await expect.poll(() => [...workers].filter(worker => /\/worker-entry-[^/]+\.js$/.test(worker.url())).length).toBe(0);
          assert.equal(await runtimeWorkers('caller-disposed'), 0);
          await observed('INJECTED');
        }
      } catch (error) {
        try {
          report.failureContext = { injected, terminal: await page.getByTestId('terminal').textContent() };
          await page.screenshot({ path: resolve(evidence, `failed-${injected ? 'injected' : 'owned'}.png`) });
        } catch (diagnosticError) {
          report.diagnosticFailure = diagnosticError instanceof Error ? diagnosticError.message : String(diagnosticError);
        }
        throw error;
      } finally {
        await context.close();
        await expect.poll(() => workers.size).toBe(0);
        report.closedContexts.push({ injected, remainingWorkers: workers.size });
      }
    }
    assert.deepEqual(report.observations.map(item => item.id), expectedIDs);
    assert.deepEqual(report.errors, []);
    assert.equal(workers.size, 0);
    report.passed = true;
  } catch (error) {
    report.failure = error instanceof Error ? error.message : String(error);
    if (page && !page.isClosed()) await page.screenshot({ path: resolve(evidence, 'failed.png') });
    throw error;
  } finally {
    await browser?.close();
    await new Promise(done => server.close(done));
    await persist();
    console.log(`[emception-ide-input] ${resolve(evidence, 'report.json')}`);
  }
});
