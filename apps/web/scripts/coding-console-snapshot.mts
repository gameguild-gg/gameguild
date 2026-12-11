export interface CodingConsoleSnapshotOptions {
  readonly key: string;
  readonly marker: string;
}

export interface CodingConsoleSnapshot {
  readonly inspected: boolean;
  readonly leaked: boolean;
  readonly failure: 'limit' | 'unreadable' | null;
}

/** Runs in the observed realm; only an acknowledgement leaves the console call. */
export function installCodingConsoleSnapshot(options: CodingConsoleSnapshotOptions): void {
  if (Reflect.has(globalThis, options.key)) return;
  let active = true;
  const installed: { readonly name: string; readonly original: unknown; readonly wrapped: (...args: unknown[]) => void }[] = [];
  function capture(args: readonly unknown[]): CodingConsoleSnapshot {
    const result: { inspected: boolean; leaked: boolean; failure: CodingConsoleSnapshot['failure'] } = {
      inspected: true, leaked: false, failure: null,
    };
    let remaining = 65_536;
    let textBudget = 1_048_576;
    const seen = new WeakSet<object>();
    function visit(value: unknown, depth: number): void {
      if (result.leaked || result.failure) return;
      if (--remaining < 0 || depth > 128) { result.failure = 'limit'; return; }
      if (typeof value === 'string' || typeof value === 'symbol') {
        const text = String(value);
        textBudget -= text.length;
        if (textBudget < 0) { result.failure = 'limit'; return; }
        if (text.includes(options.marker)) result.leaked = true;
        return;
      }
      if (value === null || (typeof value !== 'object' && typeof value !== 'function') || seen.has(value)) return;
      seen.add(value);
      if (value instanceof WeakMap || value instanceof WeakSet || value instanceof Blob) { result.failure = 'unreadable'; return; }
      if (value instanceof Map) {
        if (value.size > remaining) { result.failure = 'limit'; return; }
        for (const [key, entry] of value) { visit(key, depth + 1); visit(entry, depth + 1); }
        return;
      }
      if (value instanceof Set) {
        if (value.size > remaining) { result.failure = 'limit'; return; }
        for (const entry of value) visit(entry, depth + 1);
        return;
      }
      if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer ||
        (typeof SharedArrayBuffer !== 'undefined' && value instanceof SharedArrayBuffer)) {
        if (value.byteLength > textBudget) { result.failure = 'limit'; return; }
        const bytes = ArrayBuffer.isView(value)
          ? new Uint8Array(value.buffer, value.byteOffset, value.byteLength) : new Uint8Array(value);
        visit(new TextDecoder().decode(bytes), depth + 1);
        return;
      }
      if (Array.isArray(value) && value.length > remaining) { result.failure = 'limit'; return; }
      const keys = Reflect.ownKeys(value);
      if (keys.length > remaining) { result.failure = 'limit'; return; }
      for (const key of keys) {
        visit(key, depth + 1);
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (descriptor && 'value' in descriptor) {
          const data: unknown = descriptor.value;
          visit(data, depth + 1);
        }
      }
    }
    try { visit(args, 0); }
    catch { result.failure = 'unreadable'; }
    result.inspected = result.failure === null;
    return result;
  }
  for (const name of ['log', 'debug', 'info', 'warn', 'error', 'trace', 'group', 'groupCollapsed']) {
    const original: unknown = Reflect.get(console, name);
    if (typeof original !== 'function') continue;
    const forward = (...args: unknown[]): unknown => Reflect.apply(original, console, args);
    const wrapped = (...args: unknown[]): void => {
      if (!active) { forward(...args); return; }
      const snapshot = capture(args);
      forward(...args, `${options.key}=${JSON.stringify(snapshot)}`);
    };
    installed.push({ name, original, wrapped });
    Reflect.set(console, name, wrapped);
  }
  Object.defineProperty(globalThis, options.key, { configurable: true, value: () => {
    active = false;
    for (const { name, original, wrapped } of installed) if (Reflect.get(console, name) === wrapped) Reflect.set(console, name, original);
    Reflect.deleteProperty(globalThis, options.key);
  } });
}

export function restoreCodingConsoleSnapshot(key: string): void {
  const restore: unknown = Reflect.get(globalThis, key);
  if (typeof restore === 'function') Reflect.apply(restore, globalThis, []);
}
