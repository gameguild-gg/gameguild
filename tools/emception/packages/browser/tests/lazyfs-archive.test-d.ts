import type { FSManifest, LazyFS } from '@gameguild/emception-browser';

declare const Constructor: typeof LazyFS;
declare const manifest: FSManifest;
const fs = new Constructor(manifest, 'independent-archive-contract');
const result: Promise<Uint8Array | null> = fs.readFile('/usr/include/header.h');
const metadata: Promise<boolean> = fs.exists('/usr/include/header.h');
void result;
void metadata;
