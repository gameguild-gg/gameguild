import { createVFSManager, IDBFS, LazyFS, ToolRunner } from '@gameguild/emception-browser';
import { OverlayFS } from 'emception';
import type { ModuleLoadingCaseId, ModuleLoadingObservation } from './module-loading-contract';

const entry = '/usr/lib/emscripten/tools/compiler.mjs';
const sources: ReadonlyArray<readonly [ModuleLoadingCaseId, string]> = [
  ['success', "import fs from 'node:fs';\nimport { label } from '../src/reference.mjs';\nawait Promise.resolve();\nprocess.stdout.write(label + fs.readFileSync(0, 'utf8'));\nconsole.error('fixture-stderr');"],
  ['exit', "process.stdout.write('before-exit');\nprocess.exit(7);"],
  ['throw', "import fs from 'node:fs';\nprocess.stdout.write('before-throw');\nthrow new Error('fixture failure');"],
  ['syntax', 'export const = ;'],
  ['missing', "import fs from 'node:fs';\nimport { value } from '../src/absent.mjs';\nprocess.stdout.write(value);"],
  ['repeat-1', "import fs from 'node:fs';\nimport { label } from '../src/reference.mjs';\nprocess.stdout.write(label + fs.readFileSync(0, 'utf8'));\nconsole.error('fixture-stderr');"],
  ['repeat-2', "import fs from 'node:fs';\nimport { label } from '../src/reference.mjs';\nprocess.stdout.write(label + fs.readFileSync(0, 'utf8'));\nconsole.error('fixture-stderr');"],
];

export async function runModuleLoadingSuite(): Promise<readonly ModuleLoadingObservation[]> {
  const observations: ModuleLoadingObservation[] = [];
  const encoder = new TextEncoder();
  for (const [id, source] of sources) {
    const lazy = new LazyFS({ version: 1, generated: 'fixture', baseUrl: '/unused', files: {}, bundles: {} });
    const files = new IDBFS(`module-loading-${id}`, { volatile: true });
    await files.init();
    await files.writeFile(entry, encoder.encode(source));
    await files.writeFile('/usr/lib/emscripten/src/reference.mjs', encoder.encode("export const label = 'loader:';"));
    await files.writeFile('/tmp/.subprocess_stdin', encoder.encode('payload'));
    const runner = new ToolRunner(createVFSManager(new OverlayFS(lazy, files), lazy));
    const keys = ['console', 'process', '__emceptionNodeShims'];
    const before = keys.map(key => ({ key, own: Object.hasOwn(globalThis, key), value: Reflect.get(globalThis, key) }));
    const create = URL.createObjectURL;
    const revoke = URL.revokeObjectURL;
    const created = new Set<string>();
    const revoked = new Set<string>();
    let stdout = '';
    let stderr = '';
    URL.createObjectURL = blob => {
      const url = create.call(URL, blob);
      created.add(url);
      return url;
    };
    URL.revokeObjectURL = url => {
      revoked.add(url);
      revoke.call(URL, url);
    };
    try {
      const result = await runner.run('node', ['node', entry], {
        onStdout: text => { stdout += text; }, onStderr: text => { stderr += text; },
      });
      observations.push({
        id, result, stdout, stderr, createdUrls: created.size, revokedUrls: revoked.size,
        remainingUrls: [...created].filter(url => !revoked.has(url)),
        globalsRestored: before.every(({ key, own, value }) =>
          Object.hasOwn(globalThis, key) === own && Reflect.get(globalThis, key) === value),
      });
    } finally {
      URL.createObjectURL = create;
      URL.revokeObjectURL = revoke;
      await files.clear();
    }
  }
  return observations;
}
