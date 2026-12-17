'use client';

import { useState } from 'react';
import { runModuleLoadingSuite, runModuleLoadingWorkerSuite } from './runtime/module-loading-launcher';

export default function Page() {
  const [state, setState] = useState('ready');
  const [report, setReport] = useState(null);
  async function run(worker) {
    setState('running');
    try {
      setReport(await (worker ? runModuleLoadingWorkerSuite() : runModuleLoadingSuite()));
      setState('done');
    } catch (error) {
      setReport({ message: error instanceof Error ? error.message : String(error) });
      setState('failed');
    }
  }
  return <main>
    <button onClick={() => { void run(false); }}>Run on page</button>
    <button onClick={() => { void run(true); }}>Run in Worker</button>
    <output data-testid="report" data-state={state}>{JSON.stringify(report)}</output>
  </main>;
}
