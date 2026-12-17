import { createEmception } from '@gameguild/emception-browser';
import { Ide, PRESETS } from '@gameguild/emception-ide';
import '@gameguild/emception-ide/styles/theme.css';
import '@xterm/xterm/css/xterm.css';
import { loader } from '@monaco-editor/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

loader.config({ paths: { vs: '/monaco/vs' } });

export async function mountIDE(injected: boolean) {
  const api = injected ? await createEmception({ tty: 'none', manifestUrl: '/cdn/manifest.json' }) : undefined;
  const host = document.createElement('main');
  host.style.cssText = 'height:100vh;width:100%;overflow:hidden';
  document.body.style.margin = '0';
  document.body.append(host);
  const root = createRoot(host);
  root.render(<StrictMode><Ide title="Independent IDE input proof" api={api}
    manifestUrl="/cdn/manifest.json" workspaceConfig={PRESETS['cpp-terminal']}
    workspaceStorageKey={`emc-input-${injected ? 'injected' : 'owned'}`} /></StrictMode>);
  return { api, unmount: () => { root.unmount(); host.remove(); } };
}
