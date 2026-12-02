import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { codingSurfaceFixtureOptions } from './coding-surface-fixture-build.mjs';

const repo = fileURLToPath(new URL('../../../', import.meta.url));
const evidence = resolve(repo, 'apps/web/test-results/coding-surface-refoundation/bundling');

test('workspace data resolves without IDE, browser runtime or React modules', async () => {
  const report = await observeBundle('workspace', {
    configFile: false,
    root: resolve(repo, 'apps/web'),
    publicDir: false,
    build: {
      target: 'es2022',
      minify: false,
      lib: {
        entry: resolve(repo, 'packages/features/coding-surface/src/workspace.ts'),
        formats: ['es'],
        fileName: 'workspace',
      },
    },
  });
  assert.ok(report.modules.some(path => path.includes('/emception/packages/core/dist/workspace-presets.js')));
  const forbidden = report.modules.filter(path =>
    /\/emception\/packages\/(?:ide|browser|xterm|react|webcomponent)\//.test(path)
    || /\/(?:react|react-dom|@monaco-editor|@xterm)\//.test(path),
  );
  assert.deepEqual(forbidden, [], 'Workspace data must not resolve UI/runtime modules, even if tree-shaken.');
  assert.deepEqual(report.diagnostics, []);
});

test('actual authoring bundle preserves lazy browser runtime imports', async () => {
  const report = await observeBundle('authoring', codingSurfaceFixtureOptions('authoring', resolve(evidence, 'authoring')));
  assert.ok(report.modules.some(path => path.endsWith('/coding-surface/src/authoring-surface.tsx')));
  assert.ok(report.modules.some(path => path.includes('/emception/packages/browser/dist/')));
  assert.deepEqual(report.modules.filter(path => path.includes('/emception/packages/ide/')), []);
  assert.deepEqual(report.staticModules.filter(path => path.includes('/emception/packages/browser/')), [],
    'The authoring entry must reach the browser runtime only through dynamic imports.');
  assert.deepEqual(report.diagnostics.filter(item => item.code === 'INEFFECTIVE_DYNAMIC_IMPORT'), [],
    'SDK-internal dynamic imports must also produce actual chunk boundaries.');
  assert.ok(report.chunks.length > 1, 'The real runtime must retain separate chunks.');
});

async function observeBundle(name, options) {
  const modules = new Map();
  const diagnostics = [];
  const output = await build({
    ...options,
    plugins: [{
      name: 'observe-public-entry-graph',
      moduleParsed(info) {
        assert.ok(Array.isArray(info.importedIds), 'The bundler must expose the actual static dependency graph.');
        modules.set(info.id, { isEntry: info.isEntry, imports: info.importedIds });
      },
    }],
    build: {
      ...options.build,
      write: false,
      rolldownOptions: {
        onLog(level, log, defaultHandler) {
          if (level === 'warn' || level === 'error') diagnostics.push({ level, code: log.code, message: log.message });
          defaultHandler(level, log);
        },
      },
    },
  });
  const results = Array.isArray(output) ? output : [output];
  assert.equal(results.length, 1, 'Expected one ES-module build result.');
  assert.ok('output' in results[0]);
  const staticModules = new Set();
  function visit(id) {
    if (staticModules.has(id)) return;
    staticModules.add(id);
    for (const dependency of modules.get(id)?.imports ?? []) visit(dependency);
  }
  const entries = [...modules].filter(([, info]) => info.isEntry);
  assert.equal(entries.length, 1, 'A missing entry must not produce a vacuous static-graph pass.');
  for (const [id] of entries) visit(id);
  const report = {
    entry: name,
    modules: [...modules.keys()].sort(),
    staticModules: [...staticModules].sort(),
    diagnostics,
    chunks: results[0].output.filter(item => item.type === 'chunk').map(item => ({
      fileName: item.fileName, bytes: Buffer.byteLength(item.code),
      imports: item.imports, dynamicImports: item.dynamicImports,
    })),
  };
  await mkdir(evidence, { recursive: true });
  await writeFile(resolve(evidence, `${name}.json`), `${JSON.stringify(report, null, 2)}\n`);
  return report;
}
