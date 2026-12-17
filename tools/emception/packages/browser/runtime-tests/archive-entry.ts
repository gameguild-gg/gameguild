import { LazyFS, parseManifest } from '@gameguild/emception-browser';

export async function readArchive(manifestUrl: string, paths: readonly string[], database: string) {
  const response = await fetch(manifestUrl);
  if (!response.ok) throw new Error(`Manifest request failed: ${response.status}`);
  const value: unknown = await response.json();
  const fs = new LazyFS(parseManifest(value), database);
  await fs.init();
  const result = [];
  for (const path of paths) {
    const data = await fs.readFile(path);
    if (!data) throw new Error(`Archive fixture file absent: ${path}`);
    result.push({ path, data: [...data], mode: fs.statSync(path)?.mode });
  }
  return result;
}
