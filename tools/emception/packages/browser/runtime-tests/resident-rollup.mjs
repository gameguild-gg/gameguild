/** @type {import('./resident-rollup-contract.ts').ParseResidentRollup} */
export function parseResidentRollup(text) {
  const required = ['Rss', 'Pss', 'Private_Clean', 'Private_Dirty', 'Anonymous', 'Swap'];
  const metrics = new Map();
  for (const line of text.split('\n')) {
    const key = line.slice(0, line.indexOf(':'));
    if (!required.includes(key)) continue;
    const match = /^\w+:\s+(\d+)\s+kB\s*$/.exec(line);
    const bytes = match ? Number(match[1]) * 1024 : Number.NaN;
    if (!Number.isSafeInteger(bytes) || bytes < 0 || metrics.has(key)) throw new Error(`Invalid rollup metric: ${key}`);
    metrics.set(key, bytes);
  }
  for (const key of required) if (!metrics.has(key)) throw new Error(`Missing rollup metric: ${key}`);
  return { rssBytes: metrics.get('Rss'), pssBytes: metrics.get('Pss'),
    privateBytes: metrics.get('Private_Clean') + metrics.get('Private_Dirty'),
    anonymousBytes: metrics.get('Anonymous'), swapBytes: metrics.get('Swap') };
}
