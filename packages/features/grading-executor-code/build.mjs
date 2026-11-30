/** @file Build only the product executor against public, already-built SDK packages. */
import { spawn } from 'node:child_process';
import { readFile, access, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = import.meta.dirname;
const require = createRequire(import.meta.url);
const sdkEntries = ['emception', 'emception/testing', '@gameguild/emception-browser'];
const sdkFiles = sdkEntries.map(specifier => fileURLToPath(import.meta.resolve(specifier)));
for (const file of sdkFiles) await access(file);

await new Promise((done, reject) => {
  const child = spawn(process.execPath, [require.resolve('typescript/bin/tsc'), '--noEmit', '--pretty', 'false'],
    { cwd: root, stdio: 'inherit' });
  child.once('error', reject);
  child.once('close', (code, signal) => code === 0 ? done(undefined)
    : reject(new Error(`Executor strict compilation failed (exit ${code}, signal ${signal ?? 'none'}).`)));
});

// Check both the facade and Vite's worker graph. No SDK source alias or UI import.
const sdkPackages = sdkFiles.filter(file => file.endsWith('/dist/index.js'))
  .map(file => resolve(dirname(file), '..'));
/** @returns {import('vite').Plugin} */
function publicSdkOnly() {
  return {
    name: 'executor-public-sdk-only',
    transform(_source, id) {
      const file = id.split('?')[0];
      if (!file) return null;
      for (const pkg of sdkPackages) {
        const path = relative(pkg, file);
        if (!path.startsWith(`..${sep}`) && path !== '..' && !path.startsWith(`dist${sep}`)) {
          throw new Error('Executor build attempted to consume a non-public SDK source.');
        }
      }
      return null;
    },
  };
}

const output = resolve(root, 'dist/runtime');
await build({
  configFile: false, root, base: '/runtime/', publicDir: false,
  plugins: [publicSdkOnly()],
  build: {
    outDir: output, emptyOutDir: true, target: 'es2022', minify: false,
    lib: { entry: resolve(root, 'browser.ts'), formats: ['es'], fileName: () => 'grading.js' },
  },
  worker: { format: 'es', plugins: () => [publicSdkOnly()] },
});
await build({
  configFile: false, root, publicDir: false,
  build: {
    ssr: resolve(root, 'worker.mjs'), outDir: resolve(root, 'dist/node'), emptyOutDir: true,
    target: 'node20', minify: false,
    rolldownOptions: { output: { entryFileNames: 'worker.mjs' } },
  },
});
/** @param {string} file */
const digest = async file => createHash('sha256').update(await readFile(file)).digest('hex');
await writeFile(resolve(root, 'dist/build-receipt.json'), JSON.stringify({
  schemaVersion: 1, sdkEntries: Object.fromEntries(await Promise.all(sdkEntries.map(async (specifier, index) => {
    const file = sdkFiles[index];
    if (!file) throw new Error('Missing SDK build entry.');
    return [specifier, { path: relative(root, file), sha256: await digest(file) }];
  }))), browserBundleHash: await digest(resolve(output, 'grading.js')),
  nodeWorkerHash: await digest(resolve(root, 'dist/node/worker.mjs')),
}, null, 2) + '\n');
