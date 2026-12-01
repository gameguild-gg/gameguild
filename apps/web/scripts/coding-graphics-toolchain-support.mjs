import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { verifyCodingCycleToolchain } from './coding-cycle-toolchain-support.mjs';

/**
 * @param {string} defaultDirectory
 * @param {NodeJS.ProcessEnv} environment
 */
export async function resolveGraphicsToolchain(defaultDirectory, environment = process.env) {
  const baseline = await realpath(defaultDirectory);
  const manifestFile = path.join(baseline, 'manifest.json');
  await verifyCodingCycleToolchain(manifestFile);
  const manifestHash = createHash('sha256').update(await readFile(manifestFile)).digest('hex');
  const requested = environment.EMCEPTION_GRAPHICS_CANDIDATE_DIR;
  if (requested === undefined) return { directory: baseline, selection: { kind: 'published-default', manifestHash } };
  if (!requested.trim()) throw new Error('The graphics candidate selection cannot be empty.');
  const directory = await realpath(path.resolve(requested));
  if (directory === baseline) throw new Error('The graphics candidate directory must be different from the default.');
  const { verifyCanvasToolchainCandidate } = await import('../../../tools/emception/scripts/lib/canvas-candidate.ts');
  const candidate = await verifyCanvasToolchainCandidate(directory, manifestHash);
  await verifyCodingCycleToolchain(path.join(candidate.directory, 'manifest.json'));
  return { directory: candidate.directory, selection: {
    kind: 'local-canvas-candidate', manifestHash: candidate.manifestHash,
    parentManifestHash: candidate.parentManifestHash, buildReceiptHash: candidate.buildReceiptHash,
    buildFingerprint: candidate.manifest.buildFingerprint,
  } };
}
