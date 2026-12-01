import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const hooks = registerHooks({ load(url, context, nextLoad) {
  if (url.endsWith('/subprocess_shim.py?raw')) {
    return { format: 'module', source: `export default ${JSON.stringify(readFileSync(new URL(url), 'utf8'))}`, shortCircuit: true };
  }
  return nextLoad(url, context);
} });
let ToolRunner;
try { ({ ToolRunner } = await import('../dist/tool-runner.js')); }
finally { hooks.deregister(); }

// Actual executable WASM, assembled here without a compiler or runtime mock.
function leb(value) {
  const bytes = [];
  do { const next = value & 127; value >>>= 7; bytes.push(next | (value ? 128 : 0)); } while (value);
  return bytes;
}
const string = value => { const bytes = [...new TextEncoder().encode(value)]; return [...leb(bytes.length), ...bytes]; };
const vector = values => [...leb(values.length), ...values.flat()];
const section = (id, bytes) => [id, ...leb(bytes.length), ...bytes];

function moduleOf({ imports = [], functions = [{ name: 'main', type: 1, body: [65, 0] }], memory = true } = {}) {
  const importedFunctions = imports.filter(item => item.kind === 'function').length;
  const hasImportedMemory = imports.some(item => item.kind === 'memory');
  const types = [[96, 0, 0], [96, 0, 1, 127], [96, 1, 127, 0], [96, 1, 127, 1, 127], [96, 4, 127, 127, 127, 127, 1, 127], [96, 3, 127, 127, 127, 0], [96, 4, 127, 127, 127, 127, 0]];
  const importSection = imports.map(item => [...string(item.module), ...string(item.name),
    ...(item.kind === 'memory' ? [2, 1, 1, ...leb(16384)] : item.kind === 'table' ? [1, 112, 0, 0] : [0, item.type ?? 1])]);
  const exports = functions.flatMap((item, index) => item.name ? [[...string(item.name), 0, importedFunctions + index]] : []);
  if (memory || hasImportedMemory) exports.push([...string('memory'), 2, 0]);
  const bodies = functions.map(item => { const body = [0, ...item.body, 11]; return [...leb(body.length), ...body]; });
  return Uint8Array.from([0, 97, 115, 109, 1, 0, 0, 0,
    ...section(1, vector(types)),
    ...(imports.length ? section(2, vector(importSection)) : []),
    ...section(3, vector(functions.map(item => [item.type]))),
    ...(memory && !hasImportedMemory ? section(5, [1, 0, 1]) : []),
    ...section(7, vector(exports)), ...section(10, vector(bodies)),
  ]);
}

async function execute(bytes, observe = true, onStart = () => {}) {
  assert.equal(WebAssembly.validate(bytes), true, 'The independent fixture must be valid WASM');
  let starts = 0;
  let stderr = '';
  const runner = new ToolRunner({ fetchFile: async () => bytes });
  const result = await runner.run('wasi-run', ['wasi-run', '/execution.wasm'], {
    ...(observe ? { onProgramStart: () => { starts++; onStart(); } } : {}), onStderr: text => { stderr += text; },
  });
  assert.equal(result.stderr, stderr, 'Failure output must remain on the public stderr channel');
  return { result, starts };
}

const unsupported = [
  { module: 'env', name: 'missing_function', kind: 'function' },
  { module: 'wasi_snapshot_preview1', name: 'unknown_call', kind: 'function' },
  { module: 'wasi_unstable', name: 'unknown_call', kind: 'function' },
  { module: 'env', name: 'fd_write', kind: 'function' },
  { module: 'wasi_snapshot_preview1', name: 'toString', kind: 'function' },
  { module: 'wasi_snapshot_preview1', name: 'constructor', kind: 'function' },
  { module: 'other', name: 'memory', kind: 'memory' },
  { module: 'env', name: 'unknown_table', kind: 'table' },
  { module: 'wasi_snapshot_preview1', name: 'fd_write', kind: 'memory' },
];
for (const entry of unsupported) {
  test(`EMC-EXEC-IMPORT: rejects ${entry.module}.${entry.name} (${entry.kind}) before user code`, async () => {
    const { result, starts } = await execute(moduleOf({ imports: [entry] }));
    assert.notEqual(result.exitCode, 0);
    assert.equal(starts, 0);
    assert.match(result.stderr, /unsupported.*import/i);
    assert.ok(result.stderr.includes(`${entry.module}.${entry.name}`));
  });
}

test('EMC-EXEC-IMPORT-CALLED: an invoked missing symbol cannot fabricate a zero return', async () => {
  const { result, starts } = await execute(moduleOf({ imports: [unsupported[0]], functions: [{ name: 'main', type: 1, body: [16, 0] }] }));
  assert.notEqual(result.exitCode, 0);
  assert.equal(starts, 0);
});

test('EMC-EXEC-ENTRY-MISSING: a constructor-only module cannot claim program execution', async () => {
  const { result, starts } = await execute(moduleOf({ functions: [{ name: '__wasm_call_ctors', type: 0, body: [0] }] }));
  assert.notEqual(result.exitCode, 0);
  assert.equal(starts, 0);
  assert.match(result.stderr, /entry|_start|main/i);
});

test('EMC-EXEC-CTOR-TRAP: a constructor trap must not fall through to a successful main', async () => {
  const { result, starts } = await execute(moduleOf({ functions: [
    { name: '__wasm_call_ctors', type: 0, body: [0] }, { name: 'main', type: 1, body: [65, 0] },
  ] }));
  assert.notEqual(result.exitCode, 0);
  assert.equal(starts, 1);
  assert.match(result.stderr, /unreachable/i);
});

for (const namespace of ['wasi_snapshot_preview1', 'env']) {
  test(`EMC-EXEC-CTOR-EXIT: constructor ${namespace} exit retains the exact code and skips main`, async () => {
    const { result, starts } = await execute(moduleOf({ imports: [{ module: namespace, name: namespace === 'env' ? 'exit' : 'proc_exit', kind: 'function', type: 2 }],
      functions: [{ name: '__wasm_call_ctors', type: 0, body: [65, 7, 16, 0] }, { name: 'main', type: 1, body: [65, 0] }],
    }));
    assert.deepEqual(result, { exitCode: 7, stdout: '', stderr: '' });
    assert.equal(starts, 1);
  });
}

for (const namespace of ['wasi_snapshot_preview1', 'wasi_unstable', 'env']) {
  test(`EMC-EXEC-PROC-EXIT: supported ${namespace} preserves a real nonzero exit`, async () => {
    const { result, starts } = await execute(moduleOf({ imports: [{ module: namespace, name: namespace === 'env' ? 'exit' : 'proc_exit', kind: 'function', type: 2 }],
      functions: [{ name: '_start', type: 0, body: [65, 7, 16, 0] }],
    }));
    assert.deepEqual(result, { exitCode: 7, stdout: '', stderr: '' });
    assert.equal(starts, 1);
  });
}

test('EMC-EXEC-HEAP: supported heap-growth refusal is an explicit zero, not a fabricated import', async () => {
  const { result, starts } = await execute(moduleOf({ imports: [{ module: 'env', name: 'emscripten_resize_heap', kind: 'function', type: 3 }],
    functions: [{ name: 'main', type: 1, body: [65, 16, 16, 0] }],
  }));
  assert.deepEqual(result, { exitCode: 0, stdout: '', stderr: '' });
  assert.equal(starts, 1);
});

for (const called of [false, true]) {
  test(`EMC-EXEC-CXX-EXCEPTION: linked runtime operation is explicit, called=${called}`, async () => {
    const bytes = moduleOf({ imports: [{ module: 'env', name: '__cxa_throw', kind: 'function', type: 5 }],
      functions: [{ name: 'main', type: 1, body: called ? [65, 0, 65, 0, 65, 0, 16, 0, 65, 0] : [65, 7] }],
    });
    if (called) {
      let starts = 0;
      await assert.rejects(execute(bytes, true, () => starts++), {
        name: 'RuntimeFeatureUnavailableError', message: /C\+\+ exceptions.*unavailable/,
      });
      assert.equal(starts, 1);
    } else {
      const { result, starts } = await execute(bytes);
      assert.equal(starts, 1);
      assert.deepEqual(result, { exitCode: 7, stdout: '', stderr: '' });
    }
  });
}

for (const operation of [
  { name: '_abort_js', type: 0, args: [], diagnostic: /native.*abort/i },
  { name: '_tzset_js', type: 6, args: [65, 0, 65, 0, 65, 0, 65, 0], diagnostic: /timezone.*unavailable/i },
]) {
  for (const called of [false, true]) {
    test(`EMC-EXEC-RUNTIME-OPERATION: ${operation.name} is explicit, called=${called}`, async () => {
      const bytes = moduleOf({ imports: [{ module: 'env', name: operation.name, kind: 'function', type: operation.type }],
        functions: [{ name: 'main', type: 1, body: called ? [...operation.args, 16, 0, 65, 0] : [65, 7] }],
      });
      if (operation.name === '_tzset_js' && called) {
        let starts = 0;
        await assert.rejects(execute(bytes, true, () => starts++), { name: 'RuntimeFeatureUnavailableError', message: operation.diagnostic });
        assert.equal(starts, 1);
        return;
      }
      const { result, starts } = await execute(bytes);
      assert.equal(starts, 1);
      if (called) {
        assert.notEqual(result.exitCode, 0);
        assert.match(result.stderr, operation.diagnostic);
      } else assert.deepEqual(result, { exitCode: 7, stdout: '', stderr: '' });
    });
  }
}

for (const entry of [{ module: 'env', name: 'memory', kind: 'memory' }, { module: 'env', name: '__indirect_function_table', kind: 'table' }]) {
  test(`EMC-EXEC-IMPORT-SUPPORTED: ${entry.module}.${entry.name} retains its existing native contract`, async () => {
    const { result, starts } = await execute(moduleOf({ imports: [entry], functions: [{ name: 'main', type: 1, body: [65, 7] }] }));
    assert.deepEqual(result, { exitCode: 7, stdout: '', stderr: '' });
    assert.equal(starts, 1);
  });
}

test('EMC-EXEC-START-PRIORITY: _start takes priority over main and acknowledges exactly once', async () => {
  const { result, starts } = await execute(moduleOf({ functions: [
    { name: '_start', type: 0, body: [] }, { name: 'main', type: 1, body: [65, 7] },
  ] }));
  assert.deepEqual(result, { exitCode: 0, stdout: '', stderr: '' });
  assert.equal(starts, 1);
});

test('EMC-EXEC-OLD-CALLER: callers without an observer retain the actual main exit', async () => {
  const { result, starts } = await execute(moduleOf({ functions: [{ name: 'main', type: 1, body: [65, 7] }] }), false);
  assert.deepEqual(result, { exitCode: 7, stdout: '', stderr: '' });
  assert.equal(starts, 0);
});
