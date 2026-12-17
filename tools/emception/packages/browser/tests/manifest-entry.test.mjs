import assert from 'node:assert/strict';
import test from 'node:test';

test('the public manifest entry works in Node without loading browser bootstrap assets', async () => {
  const { parseManifest, RUNTIME_ABI } = await import('@gameguild/emception-browser/manifest');
  assert.equal(RUNTIME_ABI, 'emception-browser-v1');
  assert.throws(() => parseManifest({ schemaVersion: 2, version: 2, runtimeAbi: 'unsupported' }), /ABI/);
  const legacy = parseManifest({ version: 1, generated: 'test', baseUrl: '/cdn', files: {}, bundles: {} });
  assert.equal(legacy.version, 1);
});
