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

/** @param {import('./compiler-owner-contract.ts').CompilerOwnerResult['output']} output */
export function assertPreloadedFrontendOutput(output) {
  assert.deepEqual(output, { byteLength: 1915,
    sha256: '09e679a4d8cc361be8b2aa25582f5bbb1cb0fb9e3713aa77b275e0232854963b' },
  'Preloaded frontend must produce the exact original C2 object');
}
