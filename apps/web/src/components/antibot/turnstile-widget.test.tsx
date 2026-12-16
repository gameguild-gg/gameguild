import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

import { TurnstileWidget } from './turnstile-widget';

type RenderCall = { container: HTMLElement; options: Record<string, unknown> };

function stubTurnstile() {
  const calls: RenderCall[] = [];
  const removed: string[] = [];
  let nextId = 0;
  const turnstile = {
    render: (container: HTMLElement, options: Record<string, unknown>) => {
      calls.push({ container, options });
      return `widget-${nextId++}`;
    },
    remove: (widgetId: string) => {
      removed.push(widgetId);
    },
  };
  Object.defineProperty(window, 'turnstile', {
    value: turnstile,
    configurable: true,
    writable: true,
  });
  return { calls, removed };
}

describe('TurnstileWidget', () => {
  beforeEach(() => {
    document.getElementById('cf-turnstile-script')?.remove();
  });

  afterEach(() => {
    delete (window as { turnstile?: unknown }).turnstile;
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders nothing and reports a null token exactly once when the site key is unset', () => {
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', '');

    const onToken = vi.fn();
    const { container } = render(<TurnstileWidget onToken={onToken} />);

    expect(container).toBeEmptyDOMElement();
    expect(onToken).toHaveBeenCalledTimes(1);
    expect(onToken).toHaveBeenCalledWith(null);
  });

  it('renders the explicit-mode challenge and wires success/error/expire callbacks', () => {
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'site-key-123');
    const { calls } = stubTurnstile();

    const onToken = vi.fn();
    const { container, unmount } = render(
      <TurnstileWidget onToken={onToken} action="sign-in" id="sign-in-turnstile" />,
    );

    expect(container.querySelector('#sign-in-turnstile-container')).not.toBeNull();
    expect(calls).toHaveLength(1);
    expect(calls[0].container.id).toBe('sign-in-turnstile-container');
    expect(calls[0].options.sitekey).toBe('site-key-123');
    expect(calls[0].options.action).toBe('sign-in');

    const options = calls[0].options as {
      callback: (token: string) => void;
      'error-callback': () => void;
      'expired-callback': () => void;
    };
    options.callback('tok');
    expect(onToken).toHaveBeenLastCalledWith('tok');
    options['error-callback']();
    expect(onToken).toHaveBeenLastCalledWith(null);
    options['expired-callback']();
    expect(onToken).toHaveBeenLastCalledWith(null);
    expect(onToken).toHaveBeenCalledTimes(3);

    unmount();
  });

  it('appends the Turnstile script once and removes the widget on unmount', () => {
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'site-key-123');
    const { removed } = stubTurnstile();

    const { unmount } = render(<TurnstileWidget onToken={vi.fn()} />);
    const script = document.getElementById('cf-turnstile-script');
    expect(script).not.toBeNull();
    expect(script?.getAttribute('src')).toBe(
      'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',
    );

    unmount();
    expect(removed).toHaveLength(1);
    expect(removed[0]).toBe('widget-0');
  });

  it('changes size only when crossing 300px and ignores tokens from the replaced challenge', () => {
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'site-key-123');
    const { calls, removed } = stubTurnstile();
    const onToken = vi.fn();
    const onError = vi.fn();
    const containerWidth = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(299);
    const disconnect = vi.fn();
    let resize: (() => void) | undefined;
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { resize = callback; }
      observe() {}
      disconnect = disconnect;
    });
    const { unmount } = render(
      <TurnstileWidget responsive appearance="interaction-only" onToken={onToken} onError={onError} />,
    );
    expect(calls[0].options.size).toBe('compact');
    expect(calls[0].options.appearance).toBe('interaction-only');
    const compactCallback = calls[0].options.callback as (token: string) => void;
    const compactError = calls[0].options['error-callback'] as () => void;
    compactCallback('compact-token');

    containerWidth.mockReturnValue(250);
    resize?.();
    expect(calls).toHaveLength(1);

    containerWidth.mockReturnValue(300);
    resize?.();
    expect(removed).toEqual(['widget-0']);
    expect(calls[1].options.size).toBe('flexible');
    compactCallback('late-token');
    compactError();
    expect(onToken.mock.calls).toEqual([['compact-token'], [null]]);
    expect(onError).not.toHaveBeenCalled();

    unmount();
    expect(removed).toEqual(['widget-0', 'widget-1']);
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('shows adaptive verification on roomy viewports and asks only when needed on short phones', () => {
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'site-key-123');
    const { calls, removed } = stubTurnstile();
    const viewport = {
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal('matchMedia', vi.fn(() => viewport));
    const { unmount } = render(
      <TurnstileWidget appearance="adaptive" compactLabel="Protected by Cloudflare" onToken={vi.fn()} />,
    );
    expect(calls[0].options.appearance).toBe('always');

    const changeViewport = viewport.addEventListener.mock.calls[0][1];
    viewport.matches = true;
    changeViewport();
    expect(calls[1].options.appearance).toBe('interaction-only');
    expect(removed).toEqual(['widget-0']);

    unmount();
    expect(viewport.removeEventListener).toHaveBeenCalledWith('change', changeViewport);
  });

  it('reports a null token when the script fails to load', () => {
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'site-key-123');
    // window.turnstile stays unset so the effect takes the script-callback path.

    const onToken = vi.fn();
    const { unmount } = render(<TurnstileWidget onToken={onToken} />);

    const script = document.getElementById('cf-turnstile-script') as HTMLScriptElement;
    expect(script).not.toBeNull();
    script.dispatchEvent(new Event('error'));
    expect(onToken).toHaveBeenCalledTimes(1);
    expect(onToken).toHaveBeenCalledWith(null);

    unmount();
  });

  it('caps the poll with a timeout and reports a null token when the script never resolves', () => {
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'site-key-123');
    vi.useFakeTimers();
    const createElement = document.createElement.bind(document);
    const spy = vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = createElement(tag);
      if (tag === 'script') {
        Object.defineProperty(el, 'onload', { value: null, writable: true });
        Object.defineProperty(el, 'onerror', { value: null, writable: true });
      }
      return el;
    });
    // window.turnstile stays unset so the poll fallback keeps running.

    const onToken = vi.fn();
    const { unmount } = render(<TurnstileWidget onToken={onToken} />);

    const script = document.getElementById('cf-turnstile-script') as HTMLScriptElement;
    script.onload = null;
    script.onerror = null;

    expect(onToken).not.toHaveBeenCalled();
    vi.advanceTimersByTime(15_000);
    expect(onToken).toHaveBeenCalledTimes(1);
    expect(onToken).toHaveBeenCalledWith(null);

    spy.mockRestore();
    unmount();
    vi.useRealTimers();
  });
});
