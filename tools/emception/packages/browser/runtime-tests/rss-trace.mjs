/** @type {import('./rss-diagnostics-contract.ts').StartResidentTrace} */
export const startResidentTrace = async connection => {
  const categories = ['v8', 'v8.wasm', 'disabled-by-default-v8.compile', 'blink.worker', 'disabled-by-default-worker.scheduler'];
  await connection.send('Tracing.start', { transferMode: 'ReturnAsStream',
    traceConfig: { recordMode: 'recordUntilFull', traceBufferSizeInKb: 32768, includedCategories: categories } });
  /** @type {Promise<{ stream: string }> | undefined} */
  let stopped;
  let cleanup = () => {};
  return { categories,
    stop() {
      if (stopped) return stopped;
      /** @type {Promise<{ stream: string }>} */
      const completion = new Promise((resolve, reject) => {
        /** @param {import('./rss-diagnostics-contract.ts').ResidentTraceComplete} result */
        const complete = result => {
          if (result.dataLossOccurred || !result.stream) reject(new Error('Resident trace is incomplete or lost data.'));
          else resolve({ stream: result.stream });
        };
        const timeout = setTimeout(() => reject(new Error('Resident trace completion exceeded 10 seconds.')), 10_000);
        connection.on('Tracing.tracingComplete', complete);
        void connection.send('Tracing.end').catch(reject);
        // The outer finally also covers transport failure and timeout.
        cleanup = () => {
          clearTimeout(timeout);
          connection.off('Tracing.tracingComplete', complete);
        };
      });
      stopped = completion.finally(() => cleanup());
      return stopped;
    },
  };
};
