import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, brotliDecompressSync, constants } from 'node:zlib';
import { parseManifest } from '@gameguild/emception-browser/manifest';
import { Parser } from 'tar';
import type { CandidateManifest, CreateCanvasToolchainCandidate, VerifyCanvasToolchainCandidate } from './canvas-candidate-contract.ts';
import { createDeterministicTar } from './deterministic-tar.ts';
import { applyCanvasRuntimePatches, PATCH_SET_VERSION } from './glue-patches.mjs';

const compress = promisify(brotliCompress);
const hash = (bytes: string | Buffer) => createHash('sha256').update(bytes).digest('hex');

function record(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`Invalid ${label}.`);
  return value as Record<string, unknown>;
}

function hashField(value: unknown, label: string): string {
  if (typeof value !== 'string' || !/^[a-f0-9]{64}$/.test(value)) throw new Error(`Invalid ${label} hash.`);
  return value;
}

function release(bytes: Buffer): CandidateManifest {
  const parsed: unknown = JSON.parse(bytes.toString('utf8'));
  const manifest = parseManifest(parsed);
  if (manifest.schemaVersion !== 2) throw new Error('Candidate requires a schema-v2 manifest.');
  return manifest;
}

function inside(root: string, relative: string): string {
  if (!relative || relative.includes('\\') || path.posix.normalize(relative) !== relative || relative.startsWith('/') || relative.startsWith('../')) {
    throw new Error(`Invalid candidate path: ${relative}`);
  }
  return path.join(root, ...relative.split('/'));
}

function bundleFile(directory: string, manifest: CandidateManifest, name: string): string {
  const bundle = manifest.bundles[name];
  const prefix = `${manifest.baseUrl.replace(/\/$/, '')}/`;
  if (!bundle || !bundle.url.startsWith(prefix) || !bundle.url.endsWith('.tar.br')) throw new Error(`Invalid bundle ${name}.`);
  return inside(directory, bundle.url.slice(prefix.length));
}

async function bundleBytes(directory: string, manifest: CandidateManifest, name: string): Promise<Buffer> {
  const bytes = await readFile(bundleFile(directory, manifest, name));
  const expected = manifest.bundles[name];
  if (bytes.length !== expected.size || hash(bytes) !== expected.hash) throw new Error(`Candidate bundle hash mismatch: ${name}`);
  return bytes;
}

interface ArchiveFile { readonly path: string; readonly data: Buffer; readonly executable: boolean }

async function unpack(bytes: Buffer, manifest: CandidateManifest, name: string): Promise<ArchiveFile[]> {
  const wanted = manifest.bundles[name].files.filter(file => !manifest.files[file]?.symlink);
  const maximum = wanted.reduce((size, file) => size + (manifest.files[file]?.size ?? 0) + 1024, 1024);
  const archive = brotliDecompressSync(bytes, { maxOutputLength: maximum });
  return new Promise((resolve, reject) => {
    const files: ArchiveFile[] = [];
    const parser = new Parser({ strict: true, onReadEntry(entry) {
      const filename = `/${entry.path}`;
      const metadata = manifest.files[filename];
      if (entry.type !== 'File' || !entry.path || entry.path.startsWith('/') || path.posix.normalize(entry.path) !== entry.path || entry.path.startsWith('../')) {
        parser.abort(new Error(`Unexpected candidate bundle entry: ${filename}`));
        return;
      }
      const chunks: Buffer[] = [];
      entry.on('data', (chunk: Buffer) => chunks.push(chunk));
      entry.on('end', () => {
        const data = Buffer.concat(chunks);
        if (metadata?.hash && (entry.size !== metadata.size || hash(data) !== metadata.hash)) {
          parser.abort(new Error(`Candidate file hash mismatch: ${filename}`));
        } else files.push({ path: filename, data, executable: Boolean((entry.mode ?? 0) & 0o111) });
      });
    } });
    parser.on('error', reject);
    parser.on('end', () => {
      resolve(files);
    });
    parser.end(archive);
  });
}

function verifyArchiveDelta(before: readonly ArchiveFile[], after: readonly ArchiveFile[], selected: ReadonlySet<string>): void {
  if (before.length !== after.length) throw new Error('Candidate changes unrelated archive entries.');
  for (let index = 0; index < before.length; index++) {
    const previous = before[index];
    const current = after[index];
    if (previous.path !== current.path || previous.executable !== current.executable
      || (!selected.has(previous.path) && !previous.data.equals(current.data))) {
      throw new Error(`Candidate changes unrelated archive content: ${previous.path}`);
    }
  }
  for (const file of selected) {
    if (before.filter(entry => entry.path === file).length !== 1) throw new Error(`Candidate replacement is absent or duplicated in the archive: ${file}`);
  }
}

function checkProfiles(manifest: CandidateManifest): void {
  for (const [name, profile] of Object.entries(manifest.profiles)) {
    if (profile.profileHash !== hash(`${manifest.files[profile.glue]?.hash}:${manifest.files[profile.wasm]?.hash}`)) {
      throw new Error(`Candidate profile hash mismatch: ${name}`);
    }
  }
}

function fingerprint(manifest: CandidateManifest): string {
  const { artifactVersion, runtimeAbi, patchSetVersion, toolVersions, toolchainLockHash, buildReceiptHash, sourceProvenance, profiles, files, bundles } = manifest;
  return hash(JSON.stringify({ artifactVersion, runtimeAbi, patchSetVersion, toolVersions, toolchainLockHash, buildReceiptHash, sourceProvenance, profiles, files, bundles }));
}

async function write(directory: string, relative: string, bytes: Buffer | string): Promise<void> {
  const filename = inside(directory, relative);
  await mkdir(path.dirname(filename), { recursive: true });
  await writeFile(filename, bytes, { flag: 'wx' });
}

export const createCanvasToolchainCandidate: CreateCanvasToolchainCandidate = async options => {
  const base = await realpath(options.baseDirectory);
  const output = path.resolve(options.outputDirectory);
  await mkdir(path.dirname(output), { recursive: true });
  const destination = path.join(await realpath(path.dirname(output)), path.basename(output));
  if (destination === base || destination.startsWith(base + path.sep) || base.startsWith(destination + path.sep)) throw new Error('Candidate output must be separate from the base.');
  const parentBytes = await readFile(path.join(base, 'manifest.json'));
  const parent = release(parentBytes);
  checkProfiles(parent);
  if (parent.patchSetVersion !== PATCH_SET_VERSION) throw new Error('Candidate glue patch set does not match its parent.');
  const manifest = structuredClone(parent);
  const selected = Object.keys(options.replacements);
  if (!selected.length) throw new Error('Candidate needs explicit replacements.');
  if (!/^[a-z0-9-]+$/.test(options.recipeName)) throw new Error('Invalid candidate recipe name.');
  const recipeBytes = await readFile(inside(options.buildRoot, `artifacts/toolchain/receipts/${options.recipeName}.json`));
  const recipe = record(JSON.parse(recipeBytes.toString('utf8')), 'recipe receipt');
  if (recipe.schemaVersion !== 1 || recipe.name !== options.recipeName) throw new Error('Candidate recipe receipt mismatch.');
  if (recipe.lockHash !== manifest.toolchainLockHash) throw new Error('Candidate recipe lock mismatch.');
  hashField(recipe.recipeHash, 'recipe');
  const outputs = record(recipe.outputs, 'recipe outputs');
  const replacements = new Map<string, Buffer>();
  const replacementHashes: Record<string, { sourceHash: string; hash: string }> = {};
  for (const virtual of selected) {
    const entry = parent.files[virtual];
    if (!virtual.startsWith('/') || !entry?.bundle || entry.symlink) throw new Error(`Invalid candidate replacement: ${virtual}`);
    inside(base, virtual.slice(1));
    const filename = await realpath(options.replacements[virtual]);
    const relative = path.relative(await realpath(options.buildRoot), filename).split(path.sep).join('/');
    inside(options.buildRoot, relative);
    const bytes = await readFile(filename);
    if (outputs[relative] !== hash(bytes)) throw new Error(`Candidate recipe output hash mismatch: ${virtual}`);
    replacements.set(virtual, bytes);
    replacementHashes[virtual] = { sourceHash: hash(bytes), hash: hash(bytes) };
  }
  let canvasPairs = 0;
  for (const [name, profile] of Object.entries(manifest.profiles)) {
    const changed = replacements.has(profile.glue) || replacements.has(profile.wasm);
    if (!changed) continue;
    if (profile.kind !== 'canvas-runtime' || !replacements.has(profile.glue) || !replacements.has(profile.wasm)) {
      throw new Error(`Candidate requires a complete canvas runtime pair: ${name}`);
    }
    canvasPairs++;
    const originalGlue = replacements.get(profile.glue);
    if (!originalGlue) throw new Error(`Candidate runtime pair is missing: ${name}`);
    const glue = Buffer.from(applyCanvasRuntimePatches(originalGlue.toString('utf8'), path.posix.basename(profile.glue)).content);
    replacements.set(profile.glue, glue);
    replacementHashes[profile.glue].hash = hash(glue);
    const wasmBytes = replacements.get(profile.wasm);
    if (!wasmBytes) throw new Error(`Candidate runtime pair is missing: ${name}`);
    const wasmModule = await WebAssembly.compile(new Uint8Array(wasmBytes).buffer);
    manifest.profiles[name] = { ...profile, profileHash: hash(`${hash(glue)}:${hash(wasmBytes)}`),
      imports: WebAssembly.Module.imports(wasmModule).map(entry => `${entry.module}.${entry.name}`).sort(),
      exports: WebAssembly.Module.exports(wasmModule).map(entry => entry.name).sort() };
  }
  if (!canvasPairs) throw new Error('Candidate requires a canvas runtime pair.');
  const sourceHashes: Record<string, string> = {};
  if (!options.sourceFiles.length) throw new Error('Candidate source evidence is required.');
  for (const file of options.sourceFiles) sourceHashes[file] = hash(await readFile(inside(options.buildRoot, file)));
  const decoderHashes = Object.fromEntries(await Promise.all(['brotli_wasm.js', 'brotli_wasm.wasm'].map(async file => [file, hash(await readFile(inside(base, file)))])));
  const parentManifestHash = hash(parentBytes);
  const baseCatalogWarnings: Record<string, readonly string[]> = {};
  await mkdir(destination);
  for (const name of Object.keys(manifest.bundles)) {
    const bytes = await bundleBytes(base, parent, name);
    const selectedFiles = selected.filter(file => parent.files[file].bundle === name);
    const outputFile = bundleFile(destination, manifest, name);
    await mkdir(path.dirname(outputFile), { recursive: true });
    if (!selectedFiles.length) {
      await writeFile(outputFile, bytes, { flag: 'wx' });
      continue;
    }
    const originalFiles = await unpack(bytes, parent, name);
    const files = originalFiles.map(entry => ({ ...entry }));
    baseCatalogWarnings[name] = originalFiles.filter(entry => !parent.files[entry.path]?.hash).map(entry => entry.path);
    for (const file of selectedFiles) {
      const replacement = replacements.get(file);
      if (!replacement) throw new Error(`Candidate replacement is missing: ${file}`);
      const index = files.findIndex(entry => entry.path === file);
      if (index === -1) throw new Error(`Candidate replacement is missing from its archive: ${file}`);
      files[index] = { ...files[index], data: replacement };
      manifest.files[file] = { ...manifest.files[file], hash: hash(replacement), size: replacement.length };
    }
    verifyArchiveDelta(originalFiles, files, new Set(selectedFiles));
    const entries = files.map(entry => {
      if (Buffer.byteLength(entry.path.slice(1)) > 100) throw new Error(`Candidate tar path exceeds canonical writer support: ${entry.path}`);
      return entry;
    });
    const compressed = await compress(createDeterministicTar(entries), { params: {
      [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24,
    } });
    await writeFile(outputFile, compressed, { flag: 'wx' });
    manifest.bundles[name] = { ...manifest.bundles[name], size: compressed.length, hash: hash(compressed) };
    await write(destination, `candidate-inputs/${name}.tar.br`, bytes);
  }
  for (const file of Object.keys(decoderHashes)) await copyFile(inside(base, file), inside(destination, file));
  const receiptBytes = JSON.stringify({ schemaVersion: 1, kind: 'emception-local-canvas-candidate', parentManifestHash,
    recipeReceiptHash: hash(recipeBytes), sourceHashes, replacementHashes, decoderHashes, baseCatalogWarnings,
    fullBaseCatalogVerified: false, patchSetVersion: PATCH_SET_VERSION }, null, 2) + '\n';
  manifest.buildReceiptHash = hash(receiptBytes);
  manifest.buildFingerprint = fingerprint(manifest);
  const manifestBytes = JSON.stringify(manifest, null, 2) + '\n';
  await write(destination, 'candidate-parent.json', parentBytes);
  await write(destination, 'candidate-recipe.json', recipeBytes);
  await write(destination, 'candidate-receipt.json', receiptBytes);
  await write(destination, 'manifest.json', manifestBytes);
  await write(destination, 'candidate.json', JSON.stringify({ schemaVersion: 1, manifestHash: hash(manifestBytes), parentManifestHash }, null, 2) + '\n');
  return verifyCanvasToolchainCandidate(destination, parentManifestHash);
};

export const verifyCanvasToolchainCandidate: VerifyCanvasToolchainCandidate = async (directory, parentManifestHash) => {
  hashField(parentManifestHash, 'parent manifest');
  const root = await realpath(directory);
  const selector = record(JSON.parse(await readFile(path.join(root, 'candidate.json'), 'utf8')), 'candidate selector');
  if (selector.schemaVersion !== 1 || selector.parentManifestHash !== parentManifestHash) throw new Error('Candidate parent manifest mismatch.');
  const parentBytes = await readFile(path.join(root, 'candidate-parent.json'));
  if (hash(parentBytes) !== parentManifestHash) throw new Error('Candidate parent content mismatch.');
  const parent = release(parentBytes);
  const bytes = await readFile(path.join(root, 'manifest.json'));
  if (hash(bytes) !== selector.manifestHash) throw new Error('Candidate manifest hash mismatch.');
  const manifest = release(bytes);
  const receiptBytes = await readFile(path.join(root, 'candidate-receipt.json'));
  if (manifest.buildReceiptHash !== hash(receiptBytes)) throw new Error('Candidate receipt hash mismatch.');
  const receipt = record(JSON.parse(receiptBytes.toString('utf8')), 'candidate receipt');
  if (receipt.kind !== 'emception-local-canvas-candidate' || receipt.parentManifestHash !== parentManifestHash) throw new Error('Candidate receipt parent mismatch.');
  if (hash(await readFile(path.join(root, 'candidate-recipe.json'))) !== receipt.recipeReceiptHash) throw new Error('Candidate recipe receipt mismatch.');
  if (manifest.runtimeAbi !== parent.runtimeAbi || manifest.artifactVersion !== parent.artifactVersion || manifest.toolchainLockHash !== parent.toolchainLockHash) throw new Error('Candidate ABI/version/lock mismatch.');
  checkProfiles(manifest);
  if (manifest.buildFingerprint !== fingerprint(manifest) || manifest.buildFingerprint === parent.buildFingerprint) throw new Error('Candidate manifest fingerprint mismatch.');
  const replacements = record(receipt.replacementHashes, 'candidate replacements');
  const unpacked = new Map<string, ArchiveFile[]>();
  for (const name of Object.keys(manifest.bundles)) {
    const data = await bundleBytes(root, manifest, name);
    const selected = new Set(Object.keys(replacements).filter(file => manifest.files[file]?.bundle === name));
    if (selected.size) {
      const originalBytes = await readFile(inside(root, `candidate-inputs/${name}.tar.br`));
      if (hash(originalBytes) !== parent.bundles[name]?.hash) throw new Error('Candidate base bundle hash mismatch.');
      const originalFiles = await unpack(originalBytes, parent, name);
      const currentFiles = await unpack(data, manifest, name);
      verifyArchiveDelta(originalFiles, currentFiles, selected);
      unpacked.set(name, currentFiles);
    }
  }
  for (const [file, details] of Object.entries(replacements)) {
    if (manifest.files[file]?.hash !== record(details, 'candidate replacement').hash) throw new Error(`Candidate replacement hash mismatch: ${file}`);
  }
  for (const [file, digest] of Object.entries(record(receipt.decoderHashes, 'candidate decoder hashes'))) {
    if (hash(await readFile(inside(root, file))) !== digest) throw new Error('Candidate decoder hash mismatch.');
  }
  for (const profile of Object.values(manifest.profiles)) {
    if (!(profile.glue in replacements)) continue;
    const data = unpacked.get(manifest.files[profile.wasm].bundle ?? '')?.find(entry => entry.path === profile.wasm)?.data;
    if (!data) throw new Error('Candidate profile pair is missing.');
    const wasmModule = await WebAssembly.compile(new Uint8Array(data).buffer);
    const imports = WebAssembly.Module.imports(wasmModule).map(entry => `${entry.module}.${entry.name}`).sort();
    const exports = WebAssembly.Module.exports(wasmModule).map(entry => entry.name).sort();
    if (JSON.stringify(imports) !== JSON.stringify(profile.imports) || JSON.stringify(exports) !== JSON.stringify(profile.exports)) throw new Error('Candidate profile ABI mismatch.');
  }
  return { directory: root, manifest, manifestHash: hash(bytes), parentManifestHash, buildReceiptHash: hash(receiptBytes) };
};
