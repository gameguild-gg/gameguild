import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import {
  createMockUseAuth,
  renderWithUser,
  type MockUseAuthReturn,
} from '@/test/auth-test-helpers';

/* ------------------------------------------------------------------ */
/*  Module mocks                                                       */
/* ------------------------------------------------------------------ */

let mockAuth: MockUseAuthReturn;

vi.mock('@game-guild/client/react', () => ({
  useAuth: () => mockAuth,
}));

// Mock GIS surface (set on window in beforeEach). Captured here so tests
// can inspect calls and synthesize the credential callback.
let initializeMock: ReturnType<typeof vi.fn>;
let renderButtonMock: ReturnType<typeof vi.fn>;
let promptMock: ReturnType<typeof vi.fn>;
let disableAutoSelectMock: ReturnType<typeof vi.fn>;

// Must import AFTER mocks are registered.
const { GoogleSignInButton } = await import('@/components/google-sign-in-button');
const { GoogleSignInOption } = await import('@/components/auth/google-sign-in-option');
const { __resetGisForTest } = await import('@/components/use-google-identity-service');

const optionMessages = {
  pending: 'Entrando…',
  rejected: 'Entrada rejeitada.',
  unavailable: 'Acesso indisponível.',
  rateLimited: 'Aguarde antes de tentar novamente.',
};

function renderGoogleOption(signUpEmailDivider?: string) {
  return renderWithUser(
    <GoogleSignInOption
      authenticated={false}
      locale="pt-BR"
      redirectTo="/workspace?tab=files"
      messages={optionMessages}
      signUpEmailDivider={signUpEmailDivider}
    />,
  );
}

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe('GoogleSignInButton', () => {
  beforeEach(() => {
    mockAuth = createMockUseAuth();
    initializeMock = vi.fn();
    renderButtonMock = vi.fn((parent: HTMLElement) => {
      parent.append(document.createElement('button'));
    });
    promptMock = vi.fn();
    disableAutoSelectMock = vi.fn();

    // Reset the module-level singleton guards so each test gets a clean
    // initialize call (the singleton semantics are tested explicitly below).
    __resetGisForTest();

    // Pre-seed window.google so the hook's "script already loaded" branch
    // short-circuits — no real <script> injection in jsdom.
    (globalThis as unknown as { google: unknown }).google = {
      accounts: {
        id: {
          initialize: initializeMock,
          renderButton: renderButtonMock,
          prompt: promptMock,
          disableAutoSelect: disableAutoSelectMock,
        },
      },
    };

    vi.stubEnv('NEXT_PUBLIC_GOOGLE_CLIENT_ID', 'test-google-client-id');
  });

  afterEach(() => {
    delete (globalThis as unknown as { google?: unknown }).google;
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  /* ---------- Script + initialize wiring ---------- */

  it('calls google.accounts.id.initialize with the public client id + GIS options', async () => {
    renderWithUser(<GoogleSignInButton />);

    await waitFor(() => {
      expect(initializeMock).toHaveBeenCalledTimes(1);
    });

    const [config] = initializeMock.mock.calls[0];
    expect(config).toMatchObject({
      client_id: 'test-google-client-id',
      auto_select: false,
      cancel_on_tap_outside: false,
    });
    expect(typeof config.callback).toBe('function');
  });

  it('renders the branded button via google.accounts.id.renderButton when ready', async () => {
    renderWithUser(<GoogleSignInButton />);

    await waitFor(() => {
      expect(renderButtonMock).toHaveBeenCalledTimes(1);
    });

    const [parent, opts] = renderButtonMock.mock.calls[0];
    expect(parent).toBeInstanceOf(HTMLElement);
    expect(opts).toEqual(expect.objectContaining({ type: 'standard', shape: 'pill' }));
  });

  it('renders the native icon without a container width override', async () => {
    renderWithUser(<GoogleSignInButton options={{ type: 'icon', shape: 'square', locale: 'en-US' }} />);

    await waitFor(() => expect(renderButtonMock).toHaveBeenCalledOnce());
    expect(renderButtonMock.mock.calls[0][1]).toMatchObject({ type: 'icon', shape: 'square', locale: 'en-US' });
    expect(renderButtonMock.mock.calls[0][1]).not.toHaveProperty('width');
  });

  it('fits the branded button to the container and replaces it once per width change', async () => {
    const containerWidth = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(256);
    const disconnect = vi.fn();
    let resize: (() => void) | undefined;
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { resize = callback; }
      observe() {}
      disconnect = disconnect;
    });
    renderButtonMock.mockImplementation((parent: HTMLElement) => {
      parent.append(document.createElement('button'));
    });
    const { unmount } = renderWithUser(<GoogleSignInButton />);
    await waitFor(() => expect(renderButtonMock).toHaveBeenCalledOnce());
    const [parent, options] = renderButtonMock.mock.calls[0];
    expect(options.width).toBe(256);

    containerWidth.mockReturnValue(420);
    resize?.();
    expect(renderButtonMock.mock.lastCall?.[1].width).toBe(400);
    expect(parent.children).toHaveLength(1);
    containerWidth.mockReturnValue(450);
    resize?.();
    expect(renderButtonMock).toHaveBeenCalledTimes(2);

    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  /* ---------- Credential → signIn wiring (the real wire) ---------- */

  it('fires signIn("google", { idToken }) when GIS delivers a credential', async () => {
    renderWithUser(<GoogleSignInButton />);

    await waitFor(() => {
      expect(initializeMock).toHaveBeenCalledTimes(1);
    });

    // Adversarial check: actually invoke the registered GIS callback with
    // an untrusted ID token and assert signIn routes it to the verifier.
    const [{ callback }] = initializeMock.mock.calls[0];
    callback({ credential: 'fake-id-token' });

    await waitFor(() => {
      expect(mockAuth.signIn).toHaveBeenCalledWith('google', {
        idToken: 'fake-id-token',
      });
    });
    expect(mockAuth.signIn).toHaveBeenCalledTimes(1);
  });

  it('announces rejection, throttling and network failure, then clears the feedback on a successful retry', async () => {
    const signIn = vi.fn()
      .mockRejectedValueOnce(Object.assign(new Error('Unauthorized'), { status: 401 }))
      .mockRejectedValueOnce(Object.assign(new Error('Too many attempts'), { status: 429 }))
      .mockRejectedValueOnce(new TypeError('Connection lost'))
      .mockResolvedValueOnce(undefined);
    mockAuth = createMockUseAuth({ signIn });
    renderGoogleOption();
    await waitFor(() => expect(renderButtonMock).toHaveBeenCalledWith(
      expect.any(HTMLElement), expect.objectContaining({ locale: 'pt-BR' }),
    ));
    await waitFor(() => expect(promptMock).toHaveBeenCalledOnce());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    const [{ callback }] = initializeMock.mock.calls[0];

    await act(async () => callback({ credential: 'fixture-rejected' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Entrada rejeitada.');
    await act(async () => callback({ credential: 'fixture-throttled' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Aguarde antes de tentar novamente.');
    await act(async () => callback({ credential: 'fixture-network-error' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Acesso indisponível.');
    await act(async () => callback({ credential: 'fixture-accepted' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(signIn).toHaveBeenLastCalledWith('google', {
      idToken: 'fixture-accepted', redirectTo: '/workspace?tab=files',
    });
    expect(renderButtonMock).toHaveBeenCalledOnce();
  });

  /* ---------- Idempotency: hook does not double-initialize ---------- */

  it('does not call initialize twice when two buttons mount (singleton guard)', async () => {
    const { unmount } = renderWithUser(
      <>
        <GoogleSignInButton />
        <GoogleSignInButton />
      </>
    );

    await waitFor(() => {
      expect(initializeMock).toHaveBeenCalledTimes(1);
    });
    expect(renderButtonMock).toHaveBeenCalledTimes(2);

    unmount();
  });

  /* ---------- Error path ---------- */

  it('hides the optional Google provider when the public client id is missing', async () => {
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_CLIENT_ID', undefined);

    const { container } = renderWithUser(<GoogleSignInButton />);

    await waitFor(() => expect(container).toBeEmptyDOMElement());
    expect(initializeMock).not.toHaveBeenCalled();
    expect(renderButtonMock).not.toHaveBeenCalled();
  });

  it('omits the Google option when the provider is unconfigured', async () => {
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_CLIENT_ID', undefined);
    renderGoogleOption();

    await waitFor(() => expect(screen.queryByTestId('google-sign-in-button')).not.toBeInTheDocument());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(initializeMock).not.toHaveBeenCalled();
  });

  it.each(['error', 'load'])('hides Google after a script %s event without a usable SDK', async (event) => {
    delete (globalThis as unknown as { google?: unknown }).google;
    renderGoogleOption();

    expect(screen.getByTestId('google-sign-in-button')).not.toBeVisible();
    const scripts = document.querySelectorAll<HTMLScriptElement>('script[src^="https://accounts.google.com/gsi/client"]');
    expect(scripts).toHaveLength(1);
    await act(async () => scripts[0].dispatchEvent(new Event(event)));

    expect(screen.queryByTestId('google-sign-in-button')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(scripts[0]).not.toBeInTheDocument();
    expect(mockAuth.signIn).not.toHaveBeenCalled();
  });

  it('removes the hidden Google control when the SDK script stalls', async () => {
    vi.useFakeTimers();
    delete (globalThis as unknown as { google?: unknown }).google;
    renderGoogleOption();
    expect(screen.getByTestId('google-sign-in-button')).not.toBeVisible();

    await act(async () => vi.advanceTimersByTimeAsync(8_000));

    expect(screen.queryByTestId('google-sign-in-button')).not.toBeInTheDocument();
    expect(document.querySelector('script[src^="https://accounts.google.com/gsi/client"]')).toBeNull();
  });

  it('hides Google when the SDK never renders a control', async () => {
    vi.useFakeTimers();
    renderButtonMock.mockImplementation(() => {});
    renderGoogleOption();
    await act(async () => {});
    expect(screen.getByTestId('google-sign-in-button')).not.toBeVisible();

    await act(async () => vi.advanceTimersByTimeAsync(4_000));

    expect(screen.queryByTestId('google-sign-in-button')).not.toBeInTheDocument();
  });

  it('omits the Google sign-up button and divider if the SDK cannot render an interactive control', async () => {
    vi.useFakeTimers();
    renderButtonMock.mockImplementation((parent: HTMLElement) => {
      const control = document.createElement('button');
      control.disabled = true;
      parent.append(control);
    });
    renderGoogleOption('Ou cadastre-se com e-mail');
    await act(async () => {});

    expect(screen.getByTestId('google-sign-in-button')).not.toBeVisible();
    expect(screen.queryByText('Ou cadastre-se com e-mail')).not.toBeInTheDocument();
    await act(async () => vi.advanceTimersByTimeAsync(4_000));
    expect(screen.queryByTestId('google-sign-in-button')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(promptMock).not.toHaveBeenCalled();
  });

  it('shows the sign-up divider with a usable native button and keeps exchange recovery available', async () => {
    const signIn = vi.fn()
      .mockRejectedValueOnce(Object.assign(new Error('Unauthorized'), { status: 401 }))
      .mockResolvedValueOnce(undefined);
    mockAuth = createMockUseAuth({ signIn });
    renderGoogleOption('Ou cadastre-se com e-mail');

    expect(await screen.findByText('Ou cadastre-se com e-mail')).toBeVisible();
    expect(screen.getByTestId('google-sign-in-button')).toBeVisible();
    expect(renderButtonMock).toHaveBeenCalledWith(
      expect.any(HTMLElement), expect.objectContaining({ type: 'standard', text: 'signup_with', locale: 'pt-BR' }),
    );

    const [{ callback }] = initializeMock.mock.calls[0];
    await act(async () => callback({ credential: 'fixture-rejected' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Entrada rejeitada.');
    await act(async () => callback({ credential: 'fixture-accepted' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(signIn).toHaveBeenLastCalledWith('google', {
      idToken: 'fixture-accepted', redirectTo: '/workspace?tab=files',
    });
  });

  it('keeps the sign-up control hidden until its native iframe loads', async () => {
    const frame = document.createElement('iframe');
    frame.src = 'https://accounts.google.com/gsi/button?fixture=1';
    renderButtonMock.mockImplementation((parent: HTMLElement) => parent.append(frame));
    renderGoogleOption('Ou cadastre-se com e-mail');

    await waitFor(() => expect(renderButtonMock).toHaveBeenCalledOnce());
    expect(screen.getByTestId('google-sign-in-button')).not.toBeVisible();
    expect(screen.queryByText('Ou cadastre-se com e-mail')).not.toBeInTheDocument();
    expect(promptMock).not.toHaveBeenCalled();
    await act(async () => frame.dispatchEvent(new Event('load')));
    expect(screen.getByTestId('google-sign-in-button')).toBeVisible();
    expect(screen.getByText('Ou cadastre-se com e-mail')).toBeVisible();
    expect(promptMock).toHaveBeenCalledOnce();
  });

  it('keeps the standard button out of the layout while the SDK script is unavailable', async () => {
    delete (globalThis as unknown as { google?: unknown }).google;
    renderWithUser(<GoogleSignInButton options={{ text: 'signup_with' }} />);

    expect(screen.getByTestId('google-sign-in-button')).not.toBeVisible();
    const script = document.querySelector<HTMLScriptElement>('script[src^="https://accounts.google.com/gsi/client"]');
    expect(script).not.toBeNull();
    await act(async () => script?.dispatchEvent(new Event('error')));
    expect(screen.queryByTestId('google-sign-in-button')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps the enabled Google control if the optional One Tap prompt fails', async () => {
    promptMock.mockImplementation(() => { throw new Error('Prompt blocked'); });
    renderGoogleOption();

    await waitFor(() => expect(screen.getByTestId('google-sign-in-button')).toBeVisible());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
