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

// An actual WASI module reads exactly one byte with fd_read and returns it.
function readByteModule() {
  const string = text => [text.length, ...new TextEncoder().encode(text)];
  const section = (id, payload) => [id, payload.length, ...payload];
  const body = [0,
    65, 0, 65, 16, 54, 2, 0,
    65, 4, 65, 1, 54, 2, 0,
    65, 0, 65, 0, 65, 1, 65, 8, 16, 0, 26,
    65, 16, 45, 0, 0, 11];
  return Uint8Array.from([0, 97, 115, 109, 1, 0, 0, 0,
    ...section(1, [2, 96, 4, 127, 127, 127, 127, 1, 127, 96, 0, 1, 127]),
    ...section(2, [1, ...string('wasi_snapshot_preview1'), ...string('fd_read'), 0, 0]),
    ...section(3, [1, 1]),
    ...section(5, [1, 0, 1]),
    ...section(7, [2, ...string('main'), 0, 1, ...string('memory'), 2, 0]),
    ...section(10, [1, body.length, ...body]),
  ]);
}

for (const mode of [undefined, 'terminal', 'raw']) {
  test(`EMC-STDIN-WASI-CR: ${mode ?? 'default'} mode preserves its specified semantics`, async () => {
    const runner = new ToolRunner({ fetchFile: async () => readByteModule() });
    const result = await runner.run('wasi-run', ['wasi-run', '/read-byte.wasm'], { stdin: () => 13, stdinMode: mode });
    assert.equal(result.exitCode, mode === 'raw' ? 13 : 10);
    assert.equal(result.stderr, '');
  });
}
