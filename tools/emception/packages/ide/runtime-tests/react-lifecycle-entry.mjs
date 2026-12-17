import { act, createElement, createRef, StrictMode, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { EmceptionRun, useEmception } from '../../react/dist/index.js';
import { EVENT_DOM_NAMES } from 'emception';
import TerminalPanel from '../dist/components/TerminalPanel.js';
import DockGroup from '../dist/components/DockGroup.js';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}

function apiFixture() {
  let disposals = 0;
  return { api: { dispose() { disposals++; } }, disposed: () => disposals };
}

function factoryFixture() {
  const calls = [];
  const create = signal => {
    const pending = deferred();
    calls.push({ signal, ...pending });
    return pending.promise;
  };
  return { create, calls };
}

async function hostFixture(run) {
  const host = document.createElement('div');
  host.style.cssText = 'height:400px;width:800px';
  document.body.append(host);
  const root = createRoot(host);
  let mounted = true;
  const unmount = async () => {
    if (!mounted) return;
    mounted = false;
    await act(() => root.unmount());
  };
  try { await run({ host, render: element => act(() => root.render(element)), unmount }); }
  finally { await unmount(); host.remove(); }
}

async function hookFixture(run, strict = false) {
  await hostFixture(async host => {
    const snapshots = [];
    function Probe(props) {
      const result = useEmception(props);
      useLayoutEffect(() => { snapshots.push(result); });
      return null;
    }
    await run({ ...host, snapshots, current: () => snapshots.at(-1),
      render: opts => host.render(strict
        ? createElement(StrictMode, null, createElement(Probe, opts))
        : createElement(Probe, opts)) });
  });
}

const cases = {
  async 'EMC-REACT-RECONFIGURE'() {
    await hookFixture(async h => {
      const first = factoryFixture();
      const second = factoryFixture();
      const a = apiFixture();
      const b = apiFixture();
      await h.render(first);
      check(h.current().status === 'loading', 'Initial factory must be loading');
      await act(() => first.calls[0].resolve(a.api));
      check(h.current().api === a.api, 'Resolved API must become ready');
      await h.render(first);
      check(first.calls.length === 1 && a.disposed() === 0, 'Same factory must retain its API');
      const before = h.snapshots.length;
      await h.render(second);
      check(h.snapshots.slice(before).every(s => s.api === null && s.status === 'loading'),
        'A changed factory exposed the old API before its effects settled');
      check(first.calls[0].signal.aborted && a.disposed() === 1, 'Reconfiguration must dispose its old owner once');
      await act(() => second.calls[0].resolve(b.api));
      check(h.current().api === b.api, 'Replacement API must become ready');
      await h.unmount();
      check(b.disposed() === 1 && a.disposed() === 1, 'Each owner must be disposed once');
    });
  },
  async 'EMC-REACT-SKIP'() {
    await hookFixture(async h => {
      const f = factoryFixture();
      const a = apiFixture();
      await h.render({ ...f, skip: true });
      check(f.calls.length === 0 && h.current().status === 'idle', 'Skip must not create an API');
      await h.render(f);
      await act(() => f.calls[0].resolve(a.api));
      const before = h.snapshots.length;
      await h.render({ ...f, skip: true });
      check(h.snapshots.slice(before).every(s => s.api === null && s.status === 'idle'), 'Skip exposed a stale ready API');
      check(a.disposed() === 1, 'Skip must dispose the previous API');
      await h.render(f);
      check(h.current().status === 'loading' && h.current().api === null && f.calls.length === 2,
        'Resuming the same factory must start a new generation');
    });
  },
  async 'EMC-REACT-STALE'() {
    await hookFixture(async h => {
      const first = factoryFixture();
      const second = factoryFixture();
      const a = apiFixture();
      const b = apiFixture();
      await h.render(first);
      await h.render(second);
      await act(() => second.calls[0].resolve(b.api));
      await act(() => first.calls[0].resolve(a.api));
      check(h.current().api === b.api && a.disposed() === 1, 'Late completion must dispose itself without replacing current state');
      await h.unmount();
      check(b.disposed() === 1, 'Current completion must remain owned');
    });
  },
  async 'EMC-REACT-UNMOUNT'() {
    await hookFixture(async h => {
      const f = factoryFixture();
      const a = apiFixture();
      await h.render(f);
      await h.unmount();
      const before = h.snapshots.length;
      check(f.calls[0].signal.aborted, 'Unmount must abort a pending factory');
      await act(() => f.calls[0].resolve(a.api));
      check(a.disposed() === 1 && h.snapshots.length === before, 'Late unmounted completion must only dispose');
    });
  },
  async 'EMC-REACT-ERROR'() {
    await hookFixture(async h => {
      const first = factoryFixture();
      const second = factoryFixture();
      const failure = new Error('original failure');
      await h.render(first);
      await h.render(second);
      await act(() => first.calls[0].reject(new Error('obsolete failure')));
      check(h.current().status === 'loading', 'Stale rejection must not replace current state');
      await act(() => second.calls[0].reject(failure));
      check(h.current().status === 'error' && h.current().error === failure, 'Current rejection must preserve original error');
      await h.render(first);
      check(h.current().status === 'loading' && h.current().error === null, 'Retry must clear prior error');
    });
  },
  async 'EMC-REACT-SYNC-ERROR'() {
    await hookFixture(async h => {
      const failure = new Error('synchronous factory failure');
      await h.render({ create() { throw failure; } });
      check(h.current().status === 'error' && h.current().error === failure, 'Synchronous factory throw must become the hook error');
    });
  },
  async 'EMC-REACT-STRICT'() {
    await hookFixture(async h => {
      const f = factoryFixture();
      const owners = [];
      await h.render(f);
      for (const call of f.calls) {
        const owner = apiFixture();
        owners.push(owner);
        await act(() => call.resolve(owner.api));
        check(owner.disposed() === (call.signal.aborted ? 1 : 0), 'StrictMode replay lost an owner');
      }
      check(h.current().status === 'ready', 'StrictMode must eventually be ready');
      await h.unmount();
      check(owners.every(owner => owner.disposed() === 1), 'StrictMode must release every acquired API exactly once');
    }, true);
  },
  async 'EMC-REACT-EVENTS'() {
    await hostFixture(async h => {
      const ref = createRef();
      const a = apiFixture();
      const b = apiFixture();
      const events = [];
      await h.render(createElement(EmceptionRun, { ref, api: a.api, onStdout: p => events.push(['a', p.chunk]) }));
      const el = ref.current.element;
      const emit = chunk => el.dispatchEvent(new CustomEvent(EVENT_DOM_NAMES.stdout, { detail: { chunk } }));
      emit('first');
      await h.render(createElement(EmceptionRun, { ref, api: b.api, onStdout: p => events.push(['b', p.chunk]) }));
      check(el === ref.current.element && ref.current.api === b.api && el.api === b.api, 'API replacement must preserve the element');
      emit('second');
      await h.render(createElement(EmceptionRun, { ref, api: b.api }));
      emit('removed');
      await h.unmount();
      emit('unmounted');
      check(JSON.stringify(events) === JSON.stringify([['a', 'first'], ['b', 'second']]), 'Handlers must use current props and detach');
      check(el.api === null && a.disposed() === 0 && b.disposed() === 0, 'Injected APIs must remain caller-owned');
    });
  },
  async 'EMC-IDE-TERMINAL-OWNERS'() {
    await terminalFixture(async h => {
      const ready = [];
      const props = terminalProps(term => ready.push(['a', term]));
      await h.render(createElement(TerminalPanel, props));
      const term = ready[0][1];
      await h.render(createElement(TerminalPanel, { ...props, onBootTerminalReady: current => ready.push(['b', current]) }));
      check(ready.length === 1 && h.disposed.length === 0, 'Changing callback must not reboot the terminal');
      await h.render(createElement(TerminalPanel, { ...props, terminalTabs: [], onBootTerminalReady: current => ready.push(['b', current]) }));
      check(h.disposed.length === 1 && h.disposed[0] === term, 'Removing a tab must dispose its terminal');
      await h.render(createElement(TerminalPanel, { ...props, onBootTerminalReady: current => ready.push(['b', current]) }));
      check(ready.length === 2 && ready[1][0] === 'b' && ready[1][1] !== term, 'Remount must notify the current callback');
      await h.unmount();
      check(h.disposed.length === 2, 'Remount ownership must close once');
    });
  },
  async 'EMC-IDE-TERMINAL-TIMERS'() {
    await terminalFixture(async h => {
      await h.render(createElement(TerminalPanel, terminalProps(() => {})));
      check(h.pending.size > 0, 'Control must observe pending terminal fits');
      await h.unmount();
      check(h.pending.size === 0, 'Unmount left a scheduled fit against a disposed terminal');
    });
  },
  async 'EMC-IDE-TERMINAL-SCRATCH'() {
    await terminalFixture(async h => {
      const props = { ...terminalProps(() => {}), terminalTabs: [{ id: 'scratch', title: 'Scratch' }], activeTerminalId: 'scratch' };
      await h.render(createElement(TerminalPanel, props));
      check(h.subscriptions.size === 1, 'Scratch terminal must own one echo subscription');
      await h.render(createElement(TerminalPanel, { ...props, activeTerminalId: 'hidden' }));
      check(h.disposed.length === 0 && h.subscriptions.size === 1, 'Visibility must not recreate the terminal');
      await h.unmount();
      check(h.subscriptions.size === 0, 'Scratch input subscription was not released');
    });
  },
  async 'EMC-IDE-DOCK-IMAGE'() {
    await hostFixture(async h => {
      const props = dockProps();
      await h.render(createElement(DockGroup, props));
      const img = h.host.querySelector('img');
      check(img?.getAttribute('alt') === 'pixel.png', 'Image preview must keep its accessible filename');
      await img.decode();
      check(img.naturalWidth === 1 && img.naturalHeight === 1, 'Native data image must render');
    });
  },
  async 'EMC-IDE-DOCK-DROP'() {
    await hostFixture(async h => {
      const moves = [];
      const reorders = [];
      const props = { ...dockProps(), onMoveTab: (...args) => moves.push(args), onReorderTab: (...args) => reorders.push(args) };
      await h.render(createElement(DockGroup, props));
      const panel = h.host.firstElementChild;
      const transfer = new DataTransfer();
      transfer.setData('text/tab-id', 'external');
      await act(() => panel.dispatchEvent(new DragEvent('dragenter', { bubbles: true, dataTransfer: transfer })));
      const zone = [...panel.querySelectorAll('span')].find(el => el.textContent === '\u27a1')?.parentElement;
      check(zone, 'Cross-panel drag must expose the right drop zone');
      await act(() => zone.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: transfer })));
      check(JSON.stringify(moves) === JSON.stringify([['external', 'right']]), 'Cross-panel drop must move exactly once');
      const tab = panel.querySelector('[draggable]');
      await act(() => tab.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: transfer })));
      check(JSON.stringify(reorders) === JSON.stringify([['external', 'image']]), 'Tab drop must reorder exactly once');
    });
  },
};

function terminalProps(onBootTerminalReady) {
  return { terminalTabs: [{ id: 'terminal-1', title: 'System' }], activeTerminalId: 'terminal-1',
    onSetActiveTerminal() {}, onNewTerminal() {}, onCloseTerminal() {}, onBootTerminalReady };
}

async function terminalFixture(run) {
  const pending = new Map();
  const disposed = [];
  const subscriptions = new Map();
  const original = { setTimeout: window.setTimeout, clearTimeout: window.clearTimeout,
    dispose: Terminal.prototype.dispose, onData: Object.getOwnPropertyDescriptor(Terminal.prototype, 'onData'), fit: FitAddon.prototype.fit };
  let nextTimer = 1_000_000;
  window.setTimeout = (callback, delay, ...args) => {
    if (delay !== 80 && delay !== 100) return original.setTimeout.call(window, callback, delay, ...args);
    const id = nextTimer++;
    pending.set(id, callback);
    return id;
  };
  window.clearTimeout = id => { pending.delete(id); original.clearTimeout.call(window, id); };
  Terminal.prototype.dispose = function () {
    disposed.push(this);
    original.dispose.call(this);
    for (const [sub, owner] of subscriptions) if (owner === this) subscriptions.delete(sub);
  };
  Object.defineProperty(Terminal.prototype, 'onData', { configurable: true, get() {
    const subscribe = original.onData.get.call(this);
    return callback => {
      const sub = subscribe(callback);
      subscriptions.set(sub, this);
      return { dispose() { subscriptions.delete(sub); sub.dispose(); } };
    };
  } });
  FitAddon.prototype.fit = function () {};
  try { await hostFixture(h => run({ ...h, pending, disposed, subscriptions })); }
  finally {
    window.setTimeout = original.setTimeout;
    window.clearTimeout = original.clearTimeout;
    Terminal.prototype.dispose = original.dispose;
    Object.defineProperty(Terminal.prototype, 'onData', original.onData);
    FitAddon.prototype.fit = original.fit;
  }
}

function dockProps() {
  return { group: 'main', tabs: [{ id: 'image', type: 'image', path: 'pixel.png', group: 'main' }], activeTabId: 'image',
    files: { 'pixel.png': { type: 'image', path: 'pixel.png', content: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j4xkAAAAASUVORK5CYII=' } },
    onCanvasHost() {}, onSetActiveTab() {}, onCloseTab() {}, onMoveTab() {}, onReorderTab() {},
    onEditorMount() {}, onEditorChange() {}, canvasIsRunning: false };
}

export const caseIDs = Object.keys(cases);
export async function runCase(id) { await cases[id](); }
