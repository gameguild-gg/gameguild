import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

const original = await readFile(new URL('./fixtures/sdl3-mouse-original.c', import.meta.url), 'utf8');

function mouseRuntime(source, document) {
  const context = vm.createContext({ document, Module: { SDL3: {} } });
  function call(name) {
    const start = source.indexOf(`void Emscripten_${name}Mouse(void)`);
    assert.notEqual(start, -1);
    const body = source.slice(start, name === 'Init' ? source.indexOf('void Emscripten_QuitMouse') : undefined);
    const marker = 'MAIN_THREAD_EM_ASM({';
    const asmStart = body.indexOf(marker);
    if (asmStart === -1) return;
    const end = body.indexOf('\n    });', asmStart);
    assert.notEqual(end, -1);
    vm.runInContext(`(function () {${body.slice(asmStart + marker.length, end)}\n})()`, context);
  }
  return { init: () => call('Init'), quit: () => call('Quit'), mouse: () => context.Module.SDL3 };
}

function documentTarget() {
  const target = new EventTarget();
  const listeners = new Map();
  return {
    addEventListener(type, callback) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(callback);
      target.addEventListener(type, callback);
    },
    removeEventListener(type, callback) {
      listeners.get(type)?.delete(callback);
      target.removeEventListener(type, callback);
    },
    count: () => [...listeners.values()].reduce((total, callbacks) => total + callbacks.size, 0),
    emit(type, fields) {
      const event = new Event(type);
      Object.assign(event, fields);
      target.dispatchEvent(event);
    },
  };
}

async function patched(context) {
  const root = await mkdtemp(path.join(tmpdir(), 'emception-sdl3-mouse-'));
  context.after(() => rm(root, { recursive: true, force: true }));
  const filename = path.join(root, 'src/video/emscripten/SDL_emscriptenmouse.c');
  await mkdir(path.dirname(filename), { recursive: true });
  await writeFile(filename, original);
  const { patchSdl3Source } = await import('../lib/source-compatibility.ts');
  assert.equal(patchSdl3Source(root), true);
  return { root, filename, patchSdl3Source, source: await readFile(filename, 'utf8') };
}

test('the unmodified pinned SDL source reproduces three surviving document listeners', () => {
  const document = documentTarget();
  const runtime = mouseRuntime(original, document);
  runtime.init();
  assert.equal(document.count(), 3);
  runtime.quit();
  assert.equal(document.count(), 3);
});

test('SDL quit removes only its callbacks across five init/quit cycles', async context => {
  const { source } = await patched(context);
  const document = documentTarget();
  let hostMoves = 0;
  document.addEventListener('mousemove', () => hostMoves++);
  const runtime = mouseRuntime(source, document);
  for (let cycle = 0; cycle < 5; cycle++) {
    runtime.init();
    assert.equal(document.count(), 4);
    runtime.quit();
    assert.equal(document.count(), 1);
    document.emit('mousemove', { clientX: cycle, clientY: 7 });
  }
  assert.equal(hostMoves, 5);
});

test('SDL mouse coordinates and all five buttons retain their default behavior', async context => {
  const { source } = await patched(context);
  const document = documentTarget();
  const runtime = mouseRuntime(source, document);
  runtime.init();
  document.emit('mousemove', { clientX: 123, clientY: -45 });
  assert.equal(runtime.mouse().mouse_x, 123);
  assert.equal(runtime.mouse().mouse_y, -45);
  for (let button = 0; button < 5; button++) {
    document.emit('mousedown', { button });
    assert.equal(runtime.mouse().mouse_buttons[button], true);
    document.emit('mouseup', { button });
    assert.equal(runtime.mouse().mouse_buttons[button], false);
  }
  document.emit('mousedown', { button: -1 });
  document.emit('mousedown', { button: 5 });
  assert.deepEqual([...runtime.mouse().mouse_buttons], [false, false, false, false, false]);
  runtime.quit();
});

test('two SDL modules sharing a document have independent ownership', async context => {
  const { source } = await patched(context);
  const document = documentTarget();
  const first = mouseRuntime(source, document);
  const second = mouseRuntime(source, document);
  first.init();
  second.init();
  assert.equal(document.count(), 6);
  first.quit();
  assert.equal(document.count(), 3);
  document.emit('mousemove', { clientX: 99, clientY: 88 });
  assert.equal(first.mouse().mouse_x, 0);
  assert.equal(second.mouse().mouse_x, 99);
  second.quit();
  assert.equal(document.count(), 0);
});

test('repeated init/quit and quit-before-init are safe and reinitialization works', async context => {
  const { source } = await patched(context);
  const document = documentTarget();
  const runtime = mouseRuntime(source, document);
  runtime.quit();
  runtime.init();
  runtime.init();
  assert.equal(document.count(), 3);
  runtime.quit();
  runtime.quit();
  assert.equal(document.count(), 0);
  runtime.init();
  document.emit('mousedown', { button: 2 });
  assert.equal(runtime.mouse().mouse_buttons[2], true);
  runtime.quit();
  assert.equal(document.count(), 0);
});

test('SDL source patch is idempotent and preserves unrelated C source', async context => {
  const fixture = await patched(context);
  assert.equal(fixture.patchSdl3Source(fixture.root), false);
  assert.equal(await readFile(fixture.filename, 'utf8'), fixture.source);
  assert.ok(fixture.source.includes('mouse->CreateCursor = Emscripten_CreateCursor;'));
  assert.ok(fixture.source.includes('SDL_SetDefaultCursor(Emscripten_CreateDefaultCursor());'));
});

for (const [label, replacement] of [
  ['unknown handler', original.replace("document.addEventListener('mouseup'", "document.addEventListener('pointerup'")],
  ['unknown quit', original.replace('void Emscripten_QuitMouse(void)\n{\n}', 'void Emscripten_QuitMouse(void)\n{\n    custom_cleanup();\n}')],
  ['duplicate block', original + original],
]) {
  test(`SDL source patch rejects ${label} without a partial write`, async context => {
    const fixture = await patched(context);
    await writeFile(fixture.filename, replacement);
    assert.throws(() => fixture.patchSdl3Source(fixture.root), /unsupported upstream source shape/);
    assert.equal(await readFile(fixture.filename, 'utf8'), replacement);
  });
}
