import type { PatchSdl3Source, PrepareSdl3Port, Sdl3PortPreparationOptions } from '../lib/sdl3-port-contract.js';

declare const prepare: PrepareSdl3Port;
declare const patch: PatchSdl3Source;
declare const options: Sdl3PortPreparationOptions;

const changed: boolean = patch('/source/SDL');
const result = prepare(options);
const hashes: readonly string[] = [result.descriptorHash, result.mouseSourceHashBefore, result.mouseSourceHashAfter];
const identity: readonly string[] = [result.version, result.archiveUrl, result.archiveSha512, result.sourceDirectory];
const preparationChanged: boolean = result.changed;
void [changed, hashes, identity, preparationChanged];
