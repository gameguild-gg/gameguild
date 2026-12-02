import type { ObserveCanvasMemory } from './resource-isolation-contract.ts';

export const observeCanvasMemory: ObserveCanvasMemory = dependencies => {
  const memories: WeakRef<WebAssembly.Memory>[] = [];
  return {
    dependencies: {
      createModuleUrl: glue => dependencies.createModuleUrl(glue),
      revokeModuleUrl: url => dependencies.revokeModuleUrl(url),
      async importModule(url) {
        const namespace = await dependencies.importModule(url);
        if (typeof namespace !== 'object' || namespace === null || !('default' in namespace) || typeof namespace.default !== 'function') return namespace;
        const factory = namespace.default;
        return { ...namespace, default(config: Record<string, unknown>) {
          const instantiate = config.instantiateWasm;
          if (typeof instantiate !== 'function') return Reflect.apply(factory, namespace, [config]);
          return Reflect.apply(factory, namespace, [{ ...config,
            instantiateWasm(imports: WebAssembly.Imports, receive: (instance: WebAssembly.Instance) => void) {
              return Reflect.apply(instantiate, config, [imports, (instance: WebAssembly.Instance) => {
                const memory = instance.exports.memory;
                if (memory instanceof WebAssembly.Memory) memories.push(new WeakRef(memory));
                receive(instance);
              }]);
            },
          }]);
        } };
      },
    },
    read: () => memories.flatMap(reference => {
      const memory = reference.deref();
      return memory ? [{ byteLength: memory.buffer.byteLength,
        shared: typeof SharedArrayBuffer === 'function' && memory.buffer instanceof SharedArrayBuffer }] : [];
    }),
  };
};
