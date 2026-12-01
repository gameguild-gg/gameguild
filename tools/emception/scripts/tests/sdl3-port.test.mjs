import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const original = await readFile(new URL('./fixtures/sdl3-mouse-original.c', import.meta.url), 'utf8');

async function fixture(context) {
  const emsdkDirectory = await mkdtemp(path.join(tmpdir(), 'emception-sdl3-port-'));
  context.after(() => rm(emsdkDirectory, { recursive: true, force: true }));
  const emscripten = path.join(emsdkDirectory, 'upstream/emscripten');
  const sourceDirectory = path.join(emscripten, 'cache/ports/sdl3/SDL-release-3.4.2');
  const mouseFile = path.join(sourceDirectory, 'src/video/emscripten/SDL_emscriptenmouse.c');
  await mkdir(path.dirname(mouseFile), { recursive: true });
  await mkdir(path.join(emscripten, 'tools/ports'), { recursive: true });
  await writeFile(path.join(emscripten, 'emscripten-version.txt'), '"5.0.7"\n');
  const descriptor = 'VERSION = "3.4.2"\n';
  await writeFile(path.join(emscripten, 'tools/ports/sdl3.py'), descriptor);
  await writeFile(mouseFile, original);
  await writeFile(path.join(emscripten, 'tools/__init__.py'), '');
  await writeFile(path.join(emscripten, 'tools/ports/__init__.py'), `
import json
from pathlib import Path
from types import SimpleNamespace
root = Path(__file__).resolve().parents[2]
def record(message):
    with (root / "calls.jsonl").open("a") as log:
        log.write(json.dumps(message) + "\\n")
def get_port_by_name(name):
    assert name == "sdl3"
    return SimpleNamespace(VERSION="3.4.2", TAG="release-3.4.2", HASH="${'a'.repeat(128)}", SUBDIR="SDL-release-3.4.2")
class Ports:
    @staticmethod
    def fetch_project(name, url, sha512hash):
        assert name == "sdl3"
        assert url == "https://github.com/libsdl-org/SDL/archive/release-3.4.2.zip"
        assert sha512hash == "${'a'.repeat(128)}"
        record({"operation": "fetch", "name": name, "hash": sha512hash})
    @staticmethod
    def get_dir(*parts):
        return str(root.joinpath("cache", "ports", *parts))
    @staticmethod
    def clear_project_build(name):
        record({"operation": "clear", "name": name})
`);
  return {
    emsdkDirectory, sourceDirectory, mouseFile, emscripten,
    options: { emsdkDirectory, expectedEmsdkVersion: '5.0.7', expectedDescriptorHash: digest(descriptor) },
  };
}

test('SDL preparation verifies the descriptor and uses the hash-checked SDK port API', async context => {
  const setup = await fixture(context);
  const { prepareSdl3Port } = await import('../lib/sdl3-port.ts');
  const result = prepareSdl3Port(setup.options);
  assert.equal(result.changed, true);
  assert.equal(result.version, '3.4.2');
  assert.equal(result.sourceDirectory, setup.sourceDirectory);
  assert.equal(result.descriptorHash, setup.options.expectedDescriptorHash);
  assert.equal(result.archiveUrl, 'https://github.com/libsdl-org/SDL/archive/release-3.4.2.zip');
  assert.equal(result.archiveSha512, 'a'.repeat(128));
  assert.equal(result.mouseSourceHashBefore, digest(original));
  assert.equal(result.mouseSourceHashAfter, digest(await readFile(setup.mouseFile)));
  assert.notEqual(result.mouseSourceHashBefore, result.mouseSourceHashAfter);
  const calls = (await readFile(path.join(setup.emscripten, 'calls.jsonl'), 'utf8')).trim().split('\n').map(JSON.parse);
  assert.deepEqual(calls, [
    { operation: 'fetch', name: 'sdl3', hash: 'a'.repeat(128) },
    { operation: 'clear', name: 'sdl3' },
  ]);
  const second = prepareSdl3Port(setup.options);
  assert.equal(second.changed, false);
  assert.equal(second.mouseSourceHashAfter, result.mouseSourceHashAfter);
});

for (const [name, override, pattern] of [
  ['different descriptor', { expectedDescriptorHash: 'b'.repeat(64) }, /descriptor hash/],
  ['different SDK', { expectedEmsdkVersion: '4.0.21' }, /SDK version/],
  ['invalid descriptor identity', { expectedDescriptorHash: '' }, /descriptor hash/],
]) {
  test(`SDL preparation refuses ${name} before acquisition or mutation`, async context => {
    const setup = await fixture(context);
    const { prepareSdl3Port } = await import('../lib/sdl3-port.ts');
    assert.throws(() => prepareSdl3Port({ ...setup.options, ...override }), pattern);
    assert.equal(await readFile(setup.mouseFile, 'utf8'), original);
    await assert.rejects(readFile(path.join(setup.emscripten, 'calls.jsonl')), { code: 'ENOENT' });
  });
}

test('SDL preparation refuses an unknown mouse source without clearing compiled caches', async context => {
  const setup = await fixture(context);
  await writeFile(setup.mouseFile, 'new unsupported source');
  const { prepareSdl3Port } = await import('../lib/sdl3-port.ts');
  assert.throws(() => prepareSdl3Port(setup.options), /unsupported upstream source shape/);
  const calls = (await readFile(path.join(setup.emscripten, 'calls.jsonl'), 'utf8')).trim().split('\n').map(JSON.parse);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].operation, 'fetch');
  assert.equal(await readFile(setup.mouseFile, 'utf8'), 'new unsupported source');
});
