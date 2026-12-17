import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { codingContractFixture } from '@game-guild/coding/testing';
import { CodingWorkbench } from './coding-workbench';
import { workspaceConfigFromDefinition } from './workspace';
import type { CodingEditorController } from './types';

const bootstrap = vi.hoisted(() => ({
  init: vi.fn<() => Promise<{ editor: object }>>(),
  configure: vi.fn(),
  mounted: null as (() => void) | null,
}));

vi.mock('@monaco-editor/react', () => ({
  loader: { config: bootstrap.configure },
  default: ({ value, onChange, onMount }: { value: string; onChange: (value: string) => void; onMount?: () => void }) => {
    bootstrap.mounted = onMount ?? null;
    return <textarea data-testid="mounted-monaco" value={value} onChange={event => onChange(event.target.value)} />;
  },
}));

vi.mock('./monaco-loading', () => ({ loadCodingEditorMonaco: bootstrap.init }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  bootstrap.mounted = null;
});

function pendingLoad() {
  let resolve = () => {};
  let reject: (cause: unknown) => void = () => {};
  const namespace = { editor: {} };
  const promise = new Promise<{ editor: object }>((done, fail) => {
    resolve = () => done(namespace);
    reject = fail;
  });
  return { promise, resolve, reject, namespace };
}

function open(strict = false) {
  const definition = codingContractFixture.authoring;
  const ready = vi.fn<(controller: CodingEditorController) => void>();
  const changed = vi.fn();
  const view = <CodingWorkbench
    definition={definition} mode="grader" contextKey="frozen-attempt"
    workspaceConfig={workspaceConfigFromDefinition(definition)} enableWorkspace={false}
    allowFileCreation={false} readOnly details={<p>Frozen exercise</p>}
    controls={<button type="button">Existing review action</button>}
    result={<p>Retained result and feedback</p>} extensions={[]}
    onReady={ready} onFilesChange={changed} solving={null}
  />;
  return { ...render(strict ? <StrictMode>{view}</StrictMode> : view), ready, changed, definition };
}

describe('coding workbench visual editor lifecycle', () => {
  it('keeps loading distinct from file-controller readiness and leaves retained results available', async () => {
    const loading = pendingLoad();
    bootstrap.init.mockReturnValue(loading.promise);
    const view = open();
    expect(screen.queryByText('Editor ready', { exact: true })).toBeNull();
    expect(screen.getAllByText('Loading editor...', { exact: true }).length).toBeGreaterThan(0);
    expect(screen.getByText('Retained result and feedback')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Existing review action' }).getAttribute('disabled')).toBeNull();
    const controller = view.ready.mock.calls[0]?.[0];
    expect(controller).toBeDefined();
    expect((await controller?.getFiles())?.length).toBeGreaterThan(0);
    expect(view.changed).not.toHaveBeenCalled();
  });

  it('reports ready only after loader resolution and actual editor mounting', async () => {
    const loading = pendingLoad();
    bootstrap.init.mockReturnValue(loading.promise);
    open();
    await act(async () => loading.resolve());
    await screen.findByTestId('mounted-monaco');
    expect(bootstrap.configure).toHaveBeenCalledExactlyOnceWith({ monaco: loading.namespace });
    expect(screen.queryByText('Editor ready', { exact: true })).toBeNull();
    expect(bootstrap.mounted).not.toBeNull();
    act(() => bootstrap.mounted?.());
    expect(screen.getByText('Editor ready', { exact: true })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('retains exact source, files and result after a loader rejection without exposing raw error data', async () => {
    const loading = pendingLoad();
    bootstrap.init.mockReturnValue(loading.promise);
    const view = open();
    const controller = view.ready.mock.calls[0]?.[0];
    const before = await controller?.getFiles();
    await act(async () => loading.reject(new Error('PRIVATE-URL-OR-CREDENTIAL')));
    expect(screen.getByRole('alert').textContent).toBe('Code editor could not load. Your files are retained.');
    expect(screen.queryByText('Editor ready', { exact: true })).toBeNull();
    expect(screen.queryByTestId('mounted-monaco')).toBeNull();
    const source = screen.getByRole('textbox', { name: 'Retained source code' });
    expect(source.getAttribute('readonly')).not.toBeNull();
    expect(source).toBeInstanceOf(HTMLTextAreaElement);
    if (!(source instanceof HTMLTextAreaElement)) throw new Error('Expected retained source textarea.');
    expect(source.value).toBe(before?.find(file => file.path === view.definition.entryPoint.path)?.content);
    fireEvent.change(source, { target: { value: 'attempted overwrite' } });
    expect(await controller?.getFiles()).toEqual(before);
    expect(view.changed).not.toHaveBeenCalled();
    expect(screen.getByText('Retained result and feedback')).toBeTruthy();
    expect(document.body.textContent).not.toContain('PRIVATE-URL-OR-CREDENTIAL');
  });

  it('retained source follows explicit file selection and preserves file permissions', async () => {
    const loading = pendingLoad();
    bootstrap.init.mockReturnValue(loading.promise);
    const view = open();
    const controller = view.ready.mock.calls[0]?.[0];
    await controller?.replaceFiles([
      { path: '/home/user/main.cpp', type: 'text', content: 'frozen main', readonly: true },
      { path: '/home/user/helper.h', type: 'text', content: 'frozen header', readonly: true },
    ]);
    await act(async () => loading.reject(new Error('blocked transport')));
    fireEvent.click(screen.getByRole('tab', { name: /helper.h/ }));
    expect(screen.getByDisplayValue('frozen header')).toBe(screen.getByRole('textbox', { name: 'Retained source code' }));
    expect(await controller?.getFiles()).toEqual([
      { path: '/home/user/main.cpp', type: 'text', content: 'frozen main', readonly: true },
      { path: '/home/user/helper.h', type: 'text', content: 'frozen header', readonly: true },
    ]);
  });

  it('ignores a late module settlement after unmount without configuring another editor', async () => {
    const loading = pendingLoad();
    bootstrap.init.mockReturnValue(loading.promise);
    const view = open();
    view.unmount();
    await act(async () => loading.resolve());
    expect(bootstrap.configure).not.toHaveBeenCalled();
    expect(screen.queryByTestId('mounted-monaco')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('survives StrictMode replay without letting an obsolete initialization mark the current editor ready', async () => {
    const obsolete = pendingLoad();
    const current = pendingLoad();
    bootstrap.init.mockReturnValueOnce(obsolete.promise).mockReturnValueOnce(current.promise);
    open(true);
    await act(async () => obsolete.resolve());
    expect(bootstrap.configure).not.toHaveBeenCalled();
    expect(screen.queryByTestId('mounted-monaco')).toBeNull();
    expect(screen.queryByText('Editor ready', { exact: true })).toBeNull();
    await act(async () => current.resolve());
    await waitFor(() => expect(bootstrap.mounted).not.toBeNull());
    act(() => bootstrap.mounted?.());
    expect(screen.getByText('Editor ready', { exact: true })).toBeTruthy();
  });
});
