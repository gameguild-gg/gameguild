import { COMPILER_PREPARATIONS, FRONTEND_BUNDLES, PRELOADED_FRONTEND, type CompilerBundleTarget,
  type CreateCompilerPreparationProbe, type SelectCompilerBundleTargets } from './compiler-preparation-contract.ts';

export const selectCompilerBundleTargets: SelectCompilerBundleTargets = manifest => FRONTEND_BUNDLES.map(bundle => {
  const url = manifest.bundles[bundle]?.url;
  const candidates = Object.entries(manifest.files).filter(([, entry]) => entry.bundle === bundle && !entry.symlink)
    .map(([path]) => path).sort();
  const path = bundle === 'clang' ? '/usr/lib/clang.wasm' : candidates[0];
  const entry = manifest.files[path];
  if (!url || !path || !entry || entry.bundle !== bundle || entry.symlink || !Number.isSafeInteger(entry.size)
    || !(entry.size && entry.size > 0) || !entry.hash || !/^[a-f0-9]{64}$/.test(entry.hash)) {
    throw new Error(`Frontend bundle lacks a verified file: ${bundle}`);
  }
  return { bundle, url, path, byteLength: entry.size, sha256: entry.hash };
});

async function verifyFile(target: CompilerBundleTarget, bytes: Uint8Array | null): Promise<void> {
  if (!bytes || bytes.byteLength !== target.byteLength) throw new Error(`Frontend file length differs: ${target.path}`);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(bytes).buffer));
  const sha256 = Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('');
  if (sha256 !== target.sha256) throw new Error(`Frontend file hash differs: ${target.path}`);
}

export const createCompilerPreparationProbe: CreateCompilerPreparationProbe = ({ create, preset, targets, source }) => {
  let api: Awaited<ReturnType<typeof create>> | undefined;
  let owns = false;
  let generation = 0;
  return {
    async prepare(owner) {
      if (owns) throw new Error('Compiler preparation already owns a session');
      if (owner !== PRELOADED_FRONTEND && !COMPILER_PREPARATIONS.includes(owner)) throw new Error('Unknown compiler preparation');
      owns = true;
      const current = ++generation;
      const start = performance.now();
      const created = await create({ tty: 'none', manifestUrl: '/cdn/manifest.json' });
      if (current !== generation) { created.dispose(); throw new Error('Compiler preparation disposed during boot'); }
      api = created;
      const bootMs = performance.now() - start;
      const operationStart = performance.now();
      for (const target of targets) await verifyFile(target, await created.workspace.readFile(target.path));
      const files = targets.map(target => ({ ...target }));
      if (owner === 'archives') return { owner, bootMs, operationMs: performance.now() - operationStart, files };
      if (owner === PRELOADED_FRONTEND) {
        const paths = { sourcePath: '/home/user/main.cpp', objectPath: '/tmp/resource-probe.o', wasmPath: '/tmp/resource-probe.wasm' };
        await created.workspace.writeFile(paths.sourcePath, source);
        const tool = preset.compileTool;
        const argv = preset.compileArgv(paths);
        const result = await created.run(tool, argv, { cwd: '/home/user', stdout: 'capture', stderr: 'capture',
          preloadBundles: [...preset.bundlesToPreload] });
        if (result.exitCode !== 0 || result.timedOut) throw new Error(`Preloaded frontend failed: ${result.exitCode}; ${result.stderr}`);
        const output = await created.workspace.readFile(paths.objectPath);
        if (!output || output.length < 8 || [0, 97, 115, 109, 1, 0, 0, 0].some((value, index) => output[index] !== value)) {
          throw new Error('Preloaded frontend did not produce a WASM object');
        }
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(output).buffer));
        return { owner, bootMs, operationMs: performance.now() - operationStart, files, command: { tool, argv },
          output: { byteLength: output.length, sha256: Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('') } };
      }
      const result = await created.run('clang', ['--version'], { cwd: '/home/user', stdout: 'capture', stderr: 'capture',
        preloadBundles: [...preset.bundlesToPreload] });
      if (result.exitCode !== 0 || result.timedOut || !/\bclang version \d/.test(result.stdout)) {
        throw new Error(`Native clang preparation failed: ${result.exitCode}; ${result.stderr}; ${result.stdout}`);
      }
      return { owner, bootMs, operationMs: performance.now() - operationStart, files,
        command: { tool: 'clang', argv: ['--version'] }, version: result.stdout };
    },
    dispose() {
      const owned = api;
      api = undefined; owns = false; generation++;
      owned?.dispose();
    },
  };
};
