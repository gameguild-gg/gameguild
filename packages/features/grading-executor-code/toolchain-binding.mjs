// Each adapter version retains its exact executable identity. Updating the compiler
// requires a new adapter and separately retained historical runtime/CDN artifacts.
export const CODE_TOOLCHAIN_V1 = Object.freeze({
  artifactVersion: '4.4.0',
  runtimeAbi: 'emception-browser-v1',
  toolchainLockHash: 'eb7e07aacb067ae32910fbebcb3762902da756b1a7ce64746f14f77a25057720',
});

export const CODE_TOOLCHAIN_V2 = Object.freeze({
  artifactVersion: '4.5.1',
  runtimeAbi: 'emception-browser-v1',
  toolchainLockHash: '405e9f1fdd936ba31e11247fa1f901eaee24c4fcf641e343505df75c3d539b37',
});

export const CODE_TOOLCHAIN_V3 = Object.freeze({
  artifactVersion: '4.5.2',
  runtimeAbi: 'emception-browser-v1',
  toolchainLockHash: '405e9f1fdd936ba31e11247fa1f901eaee24c4fcf641e343505df75c3d539b37',
});

// Git history records these exact V2 identities; the adapter number was reused.
// Keep the snapshot's binding, including 4.5.2 which is also the current V3 artifact.
export const CODE_TOOLCHAIN_V2_HISTORY = Object.freeze([
  Object.freeze({ ...CODE_TOOLCHAIN_V2, artifactVersion: '4.4.1' }),
  Object.freeze({ ...CODE_TOOLCHAIN_V2, artifactVersion: '4.5.0' }),
  CODE_TOOLCHAIN_V2,
  CODE_TOOLCHAIN_V3,
]);

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function record(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }

/** @param {unknown} binding @param {unknown} manifest */
export function requireFrozenCodeToolchain(binding, manifest) {
  /** @type {(keyof typeof CODE_TOOLCHAIN_V1)[]} */
  const names = ['artifactVersion', 'runtimeAbi', 'toolchainLockHash'];
  if (
    !record(binding) ||
    Object.keys(binding).length !== names.length ||
    names.some((name) => !Object.hasOwn(binding, name)) ||
    ![CODE_TOOLCHAIN_V1, ...CODE_TOOLCHAIN_V2_HISTORY].some((identity) => names.every((name) => binding[name] === identity[name]))
  ) {
    throw new Error('Unsupported frozen Code toolchain identity.');
  }
  if (
    !record(manifest) || !record(binding) || manifest.schemaVersion !== 2 ||
    names.some((name) => manifest[name] !== binding[name]) ||
    typeof manifest.buildReceiptHash !== 'string' || !/^[a-f0-9]{64}$/.test(manifest.buildReceiptHash) ||
    typeof manifest.buildFingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(manifest.buildFingerprint)
  ) {
    throw new Error('Code grading requires verified artifacts matching its frozen toolchain.');
  }
}
