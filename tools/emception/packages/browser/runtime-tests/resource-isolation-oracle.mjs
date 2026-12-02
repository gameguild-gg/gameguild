import assert from 'node:assert/strict';
import { RESOURCE_ISOLATION_LIMITS as limits } from './resource-isolation-contract.ts';

let sequence = 0;

/** @type {import('./resource-isolation-contract.ts').AssertIsolationPlateau} */
export const assertIsolationPlateau = samples => {
  assert.equal(samples.length, limits.cycles, 'All five isolation cycles are required');
  for (const [cycle, sample] of samples.entries()) {
    assert.equal(sample.cycle, cycle, 'Isolation cycle order changed');
    assert.ok(Number.isSafeInteger(sample.rssBytes) && sample.rssBytes > 0, 'Invalid RSS observation');
    assert.equal(sample.workers, 0, 'Compiler worker survived disposal');
    assert.ok(Number.isSafeInteger(sample.listeners) && sample.listeners >= 0, 'Invalid listener observation');
    assert.ok(Number.isFinite(sample.cleanupMs) && sample.cleanupMs >= 0 && sample.cleanupMs <= limits.cleanupMs, 'Disposal exceeded cleanup limit');
    assert.ok(sample.listeners <= samples[0].listeners, 'Listener count grew');
  }
  assert.ok(Math.max(...samples.slice(1).map(sample => sample.rssBytes)) - samples[0].rssBytes <= limits.rssGrowthBytes,
    'Post-disposal RSS exceeded the original first-cycle bound');
};

/** @type {import('./resource-isolation-contract.ts').ReadWasmMemories} */
export const readWasmMemories = async connection => {
  const objectGroup = `emception-resource-memories-${sequence++}`;
  try {
    const prototype = await connection.send('Runtime.evaluate', { expression: 'WebAssembly.Memory.prototype', objectGroup });
    if (prototype.exceptionDetails || !prototype.result.objectId) throw new Error('WASM prototype observation unavailable');
    const queried = await connection.send('Runtime.queryObjects', { prototypeObjectId: prototype.result.objectId, objectGroup });
    if (!queried.objects.objectId) throw new Error('WASM query result unavailable');
    const result = await connection.send('Runtime.callFunctionOn', {
      objectId: queried.objects.objectId, returnByValue: true,
      functionDeclaration: 'function() { return Array.from(this, memory => ({ byteLength: memory.buffer.byteLength, shared: typeof SharedArrayBuffer === "function" && memory.buffer instanceof SharedArrayBuffer })); }',
    });
    const value = /** @type {unknown} */ (result.result.value);
    if (result.exceptionDetails || !Array.isArray(value)) throw new Error('WASM memory observation unavailable');
    const memories = /** @type {readonly unknown[]} */ (value);
    return memories.map(item => {
      if (typeof item !== 'object' || item === null || !('byteLength' in item) || typeof item.byteLength !== 'number'
        || !Number.isSafeInteger(item.byteLength) || item.byteLength < 0 || !('shared' in item) || typeof item.shared !== 'boolean') {
        throw new Error('Malformed WASM memory observation');
      }
      return { byteLength: Number(item.byteLength), shared: Boolean(item.shared) };
    });
  } finally { await connection.send('Runtime.releaseObjectGroup', { objectGroup }); }
};
