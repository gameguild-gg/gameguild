import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

export const archiveHash = data => createHash('sha256').update(data).digest('hex');

// Independent producer: never use the canonical writer as its own reader oracle.
export function createUstarFixture(entries) {
  return execFileSync(process.env.EMSDK_PYTHON ?? 'python3', ['-c', `
import io, json, sys, tarfile
output = io.BytesIO()
with tarfile.open(fileobj=output, mode='w', format=tarfile.USTAR_FORMAT, encoding='utf-8') as archive:
    for entry in json.load(sys.stdin):
        data = bytes(entry['data'])
        info = tarfile.TarInfo(entry['path'])
        info.size = len(data)
        info.mtime = 0
        info.mode = 0o755 if entry.get('executable') else 0o644
        archive.addfile(info, io.BytesIO(data))
sys.stdout.buffer.write(output.getvalue())
`], { input: JSON.stringify(entries.map(entry => ({ ...entry, data: [...entry.data] }))), maxBuffer: 4 * 1024 ** 2 });
}

export function archiveManifest(entries, archive, url = '/cdn/fixture.tar') {
  return {
    schemaVersion: 2, version: 2, artifactVersion: '4.5.2', runtimeAbi: 'emception-browser-v1',
    patchSetVersion: 'emception-glue-v5', buildFingerprint: 'a'.repeat(64),
    generated: '1970-01-01T00:00:00Z', baseUrl: '/cdn',
    toolVersions: { pythonMajorMinor: '3.13', pythonMajorMinorCompact: '313' }, profiles: {},
    files: Object.fromEntries(entries.map(entry => [`/${entry.path.replace(/^\//, '')}`, {
      size: entry.data.length, hash: archiveHash(entry.data), executable: Boolean(entry.executable), bundle: 'fixture', priority: 'normal',
    }])),
    bundles: { fixture: { files: entries.map(entry => `/${entry.path.replace(/^\//, '')}`), url, size: archive.length, hash: archiveHash(archive) } },
  };
}

export function recomputeHeaderChecksum(bytes, offset = 0) {
  bytes.fill(32, offset + 148, offset + 156);
  let sum = 0;
  for (const byte of bytes.subarray(offset, offset + 512)) sum += byte;
  bytes.write(`${sum.toString(8).padStart(6, '0')}\0 `, offset + 148, 8, 'ascii');
  return bytes;
}
