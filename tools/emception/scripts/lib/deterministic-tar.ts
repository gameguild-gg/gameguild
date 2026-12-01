export interface TarEntry {
  readonly path: string;
  readonly data: Uint8Array;
  readonly executable?: boolean;
}

const TAR_BLOCK_SIZE = 512;

function pathFields(path: string): { name: string; prefix: string; path: string } {
  const normalized = path.replace(/^\//, '');
  if (!normalized || Buffer.from(normalized, 'utf8').toString('utf8') !== normalized
    || normalized.includes('\0') || normalized.includes('\\')
    || normalized.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error(`Invalid USTAR path: ${path}`);
  }
  if (Buffer.byteLength(normalized) <= 100) return { name: normalized, prefix: '', path: normalized };
  for (let split = normalized.lastIndexOf('/'); split > 0; split = normalized.lastIndexOf('/', split - 1)) {
    const prefix = normalized.slice(0, split);
    const name = normalized.slice(split + 1);
    if (Buffer.byteLength(prefix) <= 155 && Buffer.byteLength(name) <= 100) {
      return { name, prefix, path: normalized };
    }
  }
  throw new Error(`Path cannot be represented in USTAR: ${path}`);
}

export function createDeterministicTar(entries: readonly TarEntry[]): Buffer {
  const blocks: Buffer[] = [];
  const paths = new Set<string>();
  for (const entry of entries) {
    const fields = pathFields(entry.path);
    if (paths.has(fields.path)) throw new Error(`Duplicate USTAR path: ${entry.path}`);
    paths.add(fields.path);
    const header = Buffer.alloc(TAR_BLOCK_SIZE);
    header.write(fields.name, 0, 100, 'utf8');
    header.write(fields.prefix, 345, 155, 'utf8');
    header.write(`${entry.executable ? '0000755' : '0000644'}\0`, 100, 8, 'utf8');
    header.write('0000000\0', 108, 8, 'utf8');
    header.write('0000000\0', 116, 8, 'utf8');
    header.write(`${entry.data.length.toString(8).padStart(11, '0')}\0`, 124, 12, 'utf8');
    header.write('00000000000\0', 136, 12, 'utf8');
    header[156] = 48;
    header.write('ustar\0', 257, 6, 'utf8');
    header.write('00', 263, 2, 'utf8');
    header.fill(0x20, 148, 156);
    let checksum = 0;
    for (const byte of header) checksum += byte;
    header.write(`${checksum.toString(8).padStart(6, '0')}\0 `, 148, 8, 'utf8');
    blocks.push(header);

    const dataBlock = Buffer.alloc(Math.ceil(entry.data.length / TAR_BLOCK_SIZE) * TAR_BLOCK_SIZE);
    dataBlock.set(entry.data);
    blocks.push(dataBlock);
  }
  blocks.push(Buffer.alloc(TAR_BLOCK_SIZE * 2));
  return Buffer.concat(blocks);
}
