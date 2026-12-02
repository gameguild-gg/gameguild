import { readFile } from 'node:fs/promises';

/** @type {import('./rss-diagnostics-contract.ts').ParseResidentMappings} */
export function parseResidentMappings(smaps) {
  /** @type {import('./rss-diagnostics-contract.ts').ResidentMapping[]} */
  const result = [];
  /** @type {{ address: string; permissions: string; path: string; metrics: Map<string, number> } | undefined} */
  let current;
  const fields = ['Size', 'Rss', 'Anonymous', 'Private_Dirty', 'Swap'];
  const complete = () => {
    if (!current) return;
    const mapping = current;
    /** @param {string} key */
    const required = key => {
      const value = mapping.metrics.get(key);
      if (value === undefined) throw new Error(`Incomplete resident mapping metric: ${key}`);
      return value;
    };
    result.push({ address: mapping.address, permissions: mapping.permissions, path: mapping.path,
      sizeBytes: required('Size'), rssBytes: required('Rss'),
      anonymousBytes: required('Anonymous'), privateDirtyBytes: required('Private_Dirty'),
      swapBytes: required('Swap') });
  };
  for (const line of smaps.split('\n')) {
    const header = /^([\da-f]+-[\da-f]+)\s+([rwxps-]{4})\s+[\da-f]+\s+[\da-f]+:[\da-f]+\s+\d+\s*(.*)$/.exec(line);
    if (header) {
      complete();
      current = { address: header[1], permissions: header[2], path: header[3], metrics: new Map() };
      continue;
    }
    const key = line.slice(0, line.indexOf(':'));
    if (!fields.includes(key)) continue;
    const metric = /^\w+:\s+(\d+)\s+kB\s*$/.exec(line);
    const bytes = metric ? Number(metric[1]) * 1024 : Number.NaN;
    if (!current || !Number.isSafeInteger(bytes) || bytes < 0 || current.metrics.has(key)) {
      throw new Error(`Invalid resident mapping metric: ${key}`);
    }
    current.metrics.set(key, bytes);
  }
  complete();
  if (!result.length) throw new Error('Resident mappings are unavailable.');
  return result;
}

/** @type {import('./rss-diagnostics-contract.ts').ReadResidentProcesses} */
export const readResidentProcesses = async (processes, readText = path => readFile(path, 'utf8')) => {
  const result = [];
  for (const process of processes) {
    if (!Number.isSafeInteger(process.id) || process.id <= 0 || !Number.isFinite(process.cpuTime) || process.cpuTime < 0) {
      throw new Error('Invalid resident process identity or CPU metric.');
    }
    let text;
    try { text = await readText(`/proc/${process.id}/smaps`); }
    catch (error) {
      if (error instanceof Error && 'code' in error && (error.code === 'ENOENT' || error.code === 'ESRCH')) {
        result.push({ ...process, departed: true, mappings: [] });
        continue;
      }
      throw error;
    }
    result.push({ ...process, departed: false, mappings: parseResidentMappings(text) });
  }
  return result;
};
