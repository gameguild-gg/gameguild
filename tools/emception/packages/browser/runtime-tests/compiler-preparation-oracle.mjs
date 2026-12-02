import assert from 'node:assert/strict';

/**
 * @param {readonly import('./compiler-preparation-contract.ts').CompilerBundleTarget[]} targets
 * @param {readonly string[]} requests
 */
export function assertPreparationRequests(targets, requests) {
  const bundles = [...new Set(requests.filter(path => path.endsWith('.tar.br')))].sort();
  const expected = [...new Set(targets.map(target => new URL(target.url, 'http://localhost').pathname))].sort();
  assert.equal(expected.length, 6, 'Preparation requires six distinct frontend bundles');
  assert.deepEqual(bundles, expected, 'Preparation requested a different native bundle workload');
  assert.ok(!requests.some(path => /\/(?:lld|clang)\.(?:wasm|mjs)$/.test(path)), 'Preparation bypassed a verified bundle');
}
