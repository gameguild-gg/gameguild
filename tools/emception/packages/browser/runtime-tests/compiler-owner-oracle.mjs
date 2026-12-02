import assert from 'node:assert/strict';

/**
 * @param {import('./compiler-owner-contract.ts').CompilerOwner} owner
 * @param {readonly string[]} requests
 */
export function assertCompilerOwnerRequests(owner, requests) {
  /** @param {string} name */
  const requested = name => requests.some(path => new RegExp(`/(?:${name})(?:\\.tar\\.br|\\.wasm|\\.mjs)(?:$|\\?)`).test(path));
  assert.ok(['boot', 'frontend', 'linker'].includes(owner), 'Unknown compiler request owner');
  assert.equal(requested('clang'), owner === 'frontend', 'Clang request does not match the isolated owner');
  assert.equal(requested('lld'), owner === 'linker', 'Linker request does not match the isolated owner');
}
