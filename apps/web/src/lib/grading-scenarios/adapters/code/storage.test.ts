// @vitest-environment node
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createCodeManifest, createCodeScenarioStore } from './storage.server';
import { parseCodeManifest } from './contracts';

const directories: string[] = [];
afterEach(async () => { for (const path of directories.splice(0)) await rm(path, { recursive: true, force: true }); });
async function storage() {
  const directory = await mkdtemp(join(tmpdir(), 'coding-lab-contract-'));
  directories.push(directory);
  return { directory, store: createCodeScenarioStore(directory) };
}
describe('Code owned local storage', () => {
  it('preserves an earlier manifest without group ownership instead of adopting or removing resources', async () => {
    const { directory, store } = await storage();
    const manifest = createCodeManifest(['function'], 'http://localhost:8080', 'http://localhost:3000');
    Reflect.deleteProperty(manifest.resources, 'assessmentGroupId');
    const recorded = JSON.stringify(manifest);
    await writeFile(join(directory, 'manifest.json'), recorded, { mode: 0o600 });
    await expect(store.read()).rejects.toThrow('Invalid Code manifest fields.');
    expect(await readFile(join(directory, 'manifest.json'), 'utf8')).toBe(recorded);
  });
  it('owns all four independent learners in the same current scenario contract', () => {
    const manifest = createCodeManifest(['function'], 'http://localhost:8080', 'http://localhost:3000');
    expect(Object.keys(manifest.personas)).toEqual(['instructor', 'learnerA', 'learnerB', 'learnerC', 'learnerD', 'outsider', 'staffReviewer']);
    expect(new Set(Object.values(manifest.personas).map((person) => person.email)).size).toBe(7);
    const userId = randomUUID();
    expect(() => parseCodeManifest({ ...manifest, personas: { ...manifest.personas,
      learnerC: { ...manifest.personas.learnerC, userId }, learnerD: { ...manifest.personas.learnerD, userId },
    } })).toThrow('Code personas must be independent.');
  });
  it('refuses an incomplete recorded persona set without migrating or deleting its ownership record', async () => {
    const { directory, store } = await storage();
    const manifest = createCodeManifest(['function'], 'http://localhost:8080', 'http://localhost:3000');
    const personas = Object.fromEntries(Object.entries(manifest.personas).filter(([key]) => key !== 'learnerC' && key !== 'learnerD'));
    const recorded = JSON.stringify({ ...manifest, personas });
    await writeFile(join(directory, 'manifest.json'), recorded, { mode: 0o600 });
    await expect(store.read()).rejects.toThrow('Invalid Code manifest fields.');
    expect(await readFile(join(directory, 'manifest.json'), 'utf8')).toBe(recorded);
  });
  it('preserves an older fixture instead of silently adding staff or discarding ownership', async () => {
    const { directory, store } = await storage();
    const manifest = createCodeManifest(['function'], 'http://localhost:8080', 'http://localhost:3000');
    const previous = structuredClone(manifest);
    Reflect.deleteProperty(previous.personas, 'staffReviewer');
    Reflect.deleteProperty(previous.resources, 'staffReviewGrant');
    const recorded = JSON.stringify(previous);
    await writeFile(join(directory, 'manifest.json'), recorded, { mode: 0o600 });
    await expect(store.read()).rejects.toThrow('Invalid Code manifest fields.');
    expect(await readFile(join(directory, 'manifest.json'), 'utf8')).toBe(recorded);
  });
  it('persists exact validated state privately without tokens or private definitions', async () => {
    const { directory, store } = await storage();
    const manifest = createCodeManifest(['function', 'standard-io'], 'http://localhost:8080', 'http://localhost:3000');
    await store.write(manifest);
    expect(await store.read()).toEqual(manifest);
    expect((await stat(join(directory, 'manifest.json'))).mode & 0o777).toBe(0o600);
    expect((await stat(directory)).mode & 0o777).toBe(0o700);
    expect(() => parseCodeManifest({ ...manifest, token: 'forbidden' })).toThrow();
    expect(() => parseCodeManifest({ ...manifest, marker: 'cgs-another-run' })).toThrow();
    expect(() => parseCodeManifest({ ...manifest, resources: { ...manifest.resources, targets: [manifest.resources.targets[0], manifest.resources.targets[0]] } })).toThrow();
    expect(() => parseCodeManifest({ ...manifest, personas: { ...manifest.personas, instructor: { ...manifest.personas.instructor, accessToken: 'forbidden' } } })).toThrow();
    await store.remove();
    expect(await store.read()).toBeNull();
  });
  it('fails closed on unreadable state, without discarding a possible ownership record', async () => {
    const { directory, store } = await storage();
    await writeFile(join(directory, 'manifest.json'), '{broken');
    await expect(store.read()).rejects.toThrow();
    expect(await readFile(join(directory, 'manifest.json'), 'utf8')).toBe('{broken');
  });
  it('serializes operations and preserves a replacement lock after failure', async () => {
    const { directory, store } = await storage();
    await store.locked(async () => {
      await expect(store.locked(async () => undefined)).rejects.toThrow(/locked/i);
      await writeFile(join(directory, 'operation.lock'), JSON.stringify({ pid: process.pid, token: 'replacement' }));
    });
    expect(JSON.parse(await readFile(join(directory, 'operation.lock'), 'utf8')).token).toBe('replacement');
  });
  it('releases only its lock even after an operation fails', async () => {
    const { store } = await storage();
    await expect(store.locked(async () => { throw new Error('fixture failure'); })).rejects.toThrow('fixture failure');
    await expect(store.locked(async () => 'next')).resolves.toBe('next');
  });
});
