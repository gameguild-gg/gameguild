import { COMPILER_OWNERS, type CompilerObjectTransfer, type CreateCompilerOwnerProbe } from './compiler-owner-contract.ts';

const paths = { sourcePath: '/home/user/main.cpp', objectPath: '/tmp/resource-probe.o', wasmPath: '/tmp/resource-probe.wasm' };

async function identity(bytes: Uint8Array): Promise<{ byteLength: number; sha256: string }> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(bytes).buffer));
  return { byteLength: bytes.byteLength, sha256: Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('') };
}

function encode(bytes: Uint8Array): string {
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 16_384) chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 16_384)));
  return btoa(chunks.join(''));
}

async function decode(object: CompilerObjectTransfer | undefined): Promise<Uint8Array> {
  if (!object) throw new Error('Linker requires the exact frontend object');
  const bytes = Uint8Array.from(atob(object.base64), byte => byte.charCodeAt(0));
  const actual = await identity(bytes);
  if (actual.byteLength !== object.byteLength || actual.sha256 !== object.sha256 || !actual.byteLength) {
    throw new Error('Transferred frontend object identity differs');
  }
  return bytes;
}

export const createCompilerOwnerProbe: CreateCompilerOwnerProbe = ({ create, preset, source }) => {
  let api: Awaited<ReturnType<typeof create>> | undefined;
  let object: CompilerObjectTransfer | undefined;
  let owns = false;
  let generation = 0;
  return {
    async prepare(owner, transferred) {
      if (owns) throw new Error('Compiler probe already owns a session');
      if (!COMPILER_OWNERS.includes(owner)) throw new Error('Unknown compiler owner');
      const input = owner === 'linker' ? await decode(transferred) : undefined;
      if (owns) throw new Error('Compiler probe already owns a session');
      owns = true;
      const current = ++generation;
      const start = performance.now();
      const created = await create({ tty: 'none', manifestUrl: '/cdn/manifest.json' });
      if (current !== generation) { created.dispose(); throw new Error('Compiler probe disposed during boot'); }
      api = created;
      const bootMs = performance.now() - start;
      if (owner === 'boot') return { owner, bootMs, operationMs: 0 };
      const tool = owner === 'frontend' ? preset.compileTool : preset.linkTool;
      const argv = owner === 'frontend' ? preset.compileArgv(paths) : preset.linkArgv(paths);
      await api.workspace.writeFile(owner === 'frontend' ? paths.sourcePath : paths.objectPath, input ?? source);
      const operationStart = performance.now();
      const result = await api.run(tool, argv, { cwd: '/home/user', stdout: 'capture', stderr: 'capture',
        preloadBundles: [...preset.bundlesToPreload] });
      const operationMs = performance.now() - operationStart;
      if (result.exitCode !== 0 || result.timedOut) throw new Error(`Isolated ${owner} failed: ${result.exitCode}; ${result.stderr}`);
      const output = await api.workspace.readFile(owner === 'frontend' ? paths.objectPath : paths.wasmPath);
      if (!output || output.length < 8 || [0, 97, 115, 109, 1, 0, 0, 0].some((value, index) => output[index] !== value)) {
        throw new Error(`Isolated ${owner} did not produce a WASM object/executable`);
      }
      const outputIdentity = await identity(output);
      if (owner === 'frontend') object = { ...outputIdentity, base64: encode(output) };
      return { owner, bootMs, operationMs, command: { tool, argv }, output: outputIdentity };
    },
    exportObject() {
      if (!object) throw new Error('No frontend object was produced');
      return { ...object };
    },
    dispose() {
      const owned = api;
      api = undefined; object = undefined; owns = false; generation++;
      owned?.dispose();
    },
  };
};
