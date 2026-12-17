import { createDeterministicTar, type TarEntry } from '../lib/deterministic-tar.ts';

const files = [{ path: '/usr/include/header.h', data: new Uint8Array([0, 255]), executable: false }] as const satisfies readonly TarEntry[];
const archive: Uint8Array = createDeterministicTar(files);
void archive;
