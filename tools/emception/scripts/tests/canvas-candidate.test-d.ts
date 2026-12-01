import type { CreateCanvasToolchainCandidate, VerifyCanvasToolchainCandidate, CanvasToolchainCandidateOptions } from '../lib/canvas-candidate-contract.js';

declare const create: CreateCanvasToolchainCandidate;
declare const verify: VerifyCanvasToolchainCandidate;
declare const options: CanvasToolchainCandidateOptions;

const candidate = await create(options);
const verified = await verify(candidate.directory, candidate.parentManifestHash);
const hashes: readonly string[] = [verified.manifestHash, verified.buildReceiptHash, verified.manifest.buildFingerprint];
const schema: 2 = verified.manifest.schemaVersion;
void [hashes, schema];
