import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { PrepareSdl3Port } from './sdl3-port-contract.ts';
import { patchSdl3Source } from './source-compatibility.ts';

const hash = (bytes: string | Buffer) => createHash('sha256').update(bytes).digest('hex');

function sdkPython(root: string, source: string): string {
  return execFileSync(process.env.EMSDK_PYTHON ?? 'python3', ['-c', source], {
    cwd: root, encoding: 'utf8', maxBuffer: 1024 * 1024,
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();
}

interface PortMetadata {
  readonly version: string;
  readonly sourceDirectory: string;
  readonly archiveUrl: string;
  readonly archiveSha512: string;
}

function parseMetadata(value: unknown): PortMetadata {
  if (!value || typeof value !== 'object'
    || !('version' in value) || typeof value.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(value.version)
    || !('sourceDirectory' in value) || typeof value.sourceDirectory !== 'string' || !path.isAbsolute(value.sourceDirectory)
    || !('archiveUrl' in value) || value.archiveUrl !== `https://github.com/libsdl-org/SDL/archive/release-${value.version}.zip`
    || !('archiveSha512' in value) || typeof value.archiveSha512 !== 'string' || !/^[a-f0-9]{128}$/.test(value.archiveSha512)) {
    throw new Error('SDL SDK port metadata is invalid.');
  }
  return {
    version: value.version, sourceDirectory: value.sourceDirectory,
    archiveUrl: value.archiveUrl, archiveSha512: value.archiveSha512,
  };
}

export const prepareSdl3Port: PrepareSdl3Port = options => {
  const root = path.join(options.emsdkDirectory, 'upstream', 'emscripten');
  const descriptorHash = hash(fs.readFileSync(path.join(root, 'tools/ports/sdl3.py')));
  if (!/^[a-f0-9]{64}$/.test(options.expectedDescriptorHash) || descriptorHash !== options.expectedDescriptorHash) {
    throw new Error('SDL SDK port descriptor hash does not match the toolchain lock.');
  }
  const sdkVersion: unknown = JSON.parse(fs.readFileSync(path.join(root, 'emscripten-version.txt'), 'utf8'));
  if (sdkVersion !== options.expectedEmsdkVersion) {
    throw new Error('SDL SDK version does not match the toolchain lock.');
  }
  const parsed: unknown = JSON.parse(sdkPython(root, `
import json
from tools import ports
port = ports.get_port_by_name('sdl3')
url = f'https://github.com/libsdl-org/SDL/archive/{port.TAG}.zip'
ports.Ports.fetch_project('sdl3', url, sha512hash=port.HASH)
print(json.dumps(dict(version=port.VERSION, sourceDirectory=ports.Ports.get_dir('sdl3', port.SUBDIR), archiveUrl=url, archiveSha512=port.HASH)))
`));
  const metadata = parseMetadata(parsed);
  const mouseFile = path.join(metadata.sourceDirectory, 'src/video/emscripten/SDL_emscriptenmouse.c');
  const mouseSourceHashBefore = hash(fs.readFileSync(mouseFile));
  const changed = patchSdl3Source(metadata.sourceDirectory);
  // A prior interrupted recipe may have patched source without rebuilding its
  // archive. Every actual SDL recipe rebuild clears only this port's cache.
  sdkPython(root, "from tools import ports; ports.Ports.clear_project_build('sdl3')");
  return {
    ...metadata, descriptorHash, mouseSourceHashBefore,
    mouseSourceHashAfter: hash(fs.readFileSync(mouseFile)), changed,
  };
};
