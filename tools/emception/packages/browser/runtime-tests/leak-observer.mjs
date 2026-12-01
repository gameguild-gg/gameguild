/** @type {import('./leak-observer-contract.ts').CollectDisposedBrowserGarbage} */
export const collectDisposedBrowserGarbage = async (page, connection, browserConnection) => {
  if (page.workers().length !== 0) throw new Error('Leak observation requires zero live workers before preparation.');
  await browserConnection.send('Memory.simulatePressureNotification', { level: 'critical' });
  await connection.send('HeapProfiler.collectGarbage');
  if (page.workers().length !== 0) throw new Error('Live workers appeared during leak observation.');
};
