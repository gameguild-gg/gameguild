'use client';

/**
 * useAuth Hook
 *
 * Provides authentication actions (signIn, signOut, signUp)
 * for use in React client components.
 *
 * These call the auth API routes directly from the browser,
 * handling CSRF tokens automatically.
 *
 * @example
 * ```tsx
 * import { useAuth } from '@game-guild/client/react';
 *
 * function LoginForm() {
 *   const { signIn, signUp, signOut, isLoading } = useAuth();
 *
 *   async function handleSubmit(e: FormEvent) {
 *     e.preventDefault();
 *     const formData = new FormData(e.target as HTMLFormElement);
 *     await signIn('credentials', {
 *       email: formData.get('email') as string,
 *       password: formData.get('password') as string,
 *       redirectTo: '/dashboard',
 *     });
 *   }
 *
 *   return <form onSubmit={handleSubmit}>...</form>;
 * }
 * ```
 */

import { useCallback, useState, useRef, useContext, useEffect } from 'react';
import { assertSafeServiceUrl } from '../../runtime/security/safe-remote-url';
import { SessionContext } from './session-provider';
import { AuthError, EmailVerificationRequiredError, MfaRequiredError, parseMfaEnrollmentOffer, type MfaEnrollmentOffer } from '../../runtime/auth/errors';

const MFA_CHALLENGE_STORAGE_KEY = 'gg.auth.mfaChallenge';

/** Payload shape returned by auth endpoints on error responses. */
interface AuthErrorResponse {
  error?: string;
  message?: string;
  detail?: string;
  mfaToken?: string;
  availableMethods?: string[];
  mfaEnrollment?: unknown;
  userId?: string;
  email?: string;
}

/** A pending first-factor challenge plus, for required-MFA subjects with no enrolled factor, the one-time enrollment offer. */
export interface MfaChallenge {
  mfaToken: string;
  availableMethods: string[];
  mfaEnrollment?: MfaEnrollmentOffer;
  /** The subject of the pending challenge; the email challenge endpoint is addressed by it
   *  (issue #1298 J2). Post-password-proof data only: it never reaches an unknown account. */
  userId?: string;
}

function readStoredMfaChallenge(): UseAuthReturn['mfaChallenge'] {
  /* v8 ignore start */
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(MFA_CHALLENGE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { mfaToken?: unknown; availableMethods?: unknown; mfaEnrollment?: unknown; userId?: unknown };
    if (typeof parsed.mfaToken !== 'string' || !Array.isArray(parsed.availableMethods)) return null;
    const enrollment = parseMfaEnrollmentOffer(parsed.mfaEnrollment);
    return {
      mfaToken: parsed.mfaToken,
      availableMethods: parsed.availableMethods.filter((m): m is string => typeof m === 'string'),
      ...(enrollment ? { mfaEnrollment: enrollment } : {}),
      ...(typeof parsed.userId === 'string' ? { userId: parsed.userId } : {}),
    };
  } catch {
    return null;
  }
  /* v8 ignore stop */
}

/**
 * Options for client-side authentication actions
 */
export interface AuthActionOptions {
  /** Optional observer for a confirmed new account, before navigation. */
  onRegistered?: (userId: string) => void;
  /** Base path for auth API (default: '/api/auth') */
  basePath?: string;
}

/**
 * Return type of useAuth
 */
export interface UseAuthReturn {
  /** Expiring first-factor challenge, persisted in sessionStorage so it survives route navigation. */
  mfaChallenge: MfaChallenge | null;
  clearMfa: () => void;
  /** Sign in with a provider */
  signIn: (
    provider?: string,
    options?: Record<string, unknown> & {
      redirectTo?: string;
      redirect?: boolean;
    },
  ) => Promise<void>;

  /** Sign up with credentials */
  signUp: (credentials: {
    username: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    tenantId?: string;
    turnstileToken?: string;
    /**
     * Guest bearer token presented when registering from a guest session
     * (issue #213). A valid guest session is upgraded into the issued
     * authenticated session; an invalid token never blocks registration.
     */
    guestAccessToken?: string;
    redirectTo?: string;
    redirect?: boolean;
  }) => Promise<void>;

  /** Sign out */
  signOut: (options?: { redirectTo?: string; redirect?: boolean }) => Promise<void>;

  /** Whether an auth action is in progress */
  isLoading: boolean;

  /** Last error from an auth action */
  error: Error | null;

  /** Clear the error state */
  clearError: () => void;
}

/**
 * Hook for client-side authentication actions.
 */
export function useAuth(options?: AuthActionOptions): UseAuthReturn {
  const { basePath = '/api/auth', onRegistered } = options ?? {};

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [mfaChallenge, setMfaChallenge] = useState<UseAuthReturn['mfaChallenge']>(() => readStoredMfaChallenge());
  const csrfTokenRef = useRef<string | null>(null);
  const basePathRef = useRef(basePath);

  useEffect(() => {
    basePathRef.current = basePath;
  }, [basePath]);

  // Access session context for updating state after auth actions
  const sessionContext = useContext(SessionContext);

  /**
   * Fetch a CSRF token
   */
  const getCSRFToken = useCallback(async (): Promise<string> => {
    /* v8 ignore start */
    if (csrfTokenRef.current) return csrfTokenRef.current;
    /* v8 ignore stop */

    const response = await fetch(`${basePathRef.current}/csrf`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch CSRF token');
    }

    const data = (await response.json()) as { csrfToken?: unknown };
    if (typeof data.csrfToken !== 'string') {
      throw new Error('Failed to fetch CSRF token');
    }
    csrfTokenRef.current = data.csrfToken;
    return data.csrfToken;
  }, []);

  /**
   * Sign in
   */
  const signIn = useCallback(
    async (
      provider: string = 'credentials',
      actionOptions?: Record<string, unknown> & {
        redirectTo?: string;
        redirect?: boolean;
      },
    ): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const csrfToken = await getCSRFToken();
        const { redirectTo, redirect = true, ...credentials } = actionOptions ?? {};

        // SSRF (Codacy rule-node-ssrf) — false positive: the target origin is
        // pinned to the hook's configured auth base path by assertSafeServiceUrl;
        // the provider segment cannot select another origin.
        const response = await fetch(assertSafeServiceUrl(`${basePathRef.current}/signin/${provider}`, basePathRef.current), {
          redirect: 'error',
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...credentials,
            csrfToken,
            redirectTo,
            redirect: false, // Always handle redirect client-side
          }),
        });

        // Clear cached CSRF token after use
        csrfTokenRef.current = null;

        if (!response.ok) {
          const errorData = (await response.json().catch(() => ({}))) as AuthErrorResponse;
          if (errorData.error === 'MfaRequired' && typeof errorData.mfaToken === 'string' && /^[A-Za-z0-9_-]{43}$/.test(errorData.mfaToken)) {
            const availableMethods = Array.isArray(errorData.availableMethods)
              ? errorData.availableMethods.filter((m: unknown): m is string => typeof m === 'string')
              : [];
            const enrollment = parseMfaEnrollmentOffer(errorData.mfaEnrollment);
            const userId = typeof errorData.userId === 'string' ? errorData.userId : undefined;
            const challenge: MfaChallenge = {
              mfaToken: errorData.mfaToken,
              availableMethods,
              ...(enrollment ? { mfaEnrollment: enrollment } : {}),
              ...(userId ? { userId } : {}),
            };
            /* v8 ignore start */
            try {
              window.sessionStorage.setItem(MFA_CHALLENGE_STORAGE_KEY, JSON.stringify(challenge));
            } catch {
              /* storage unavailable */
            }
            /* v8 ignore stop */
            setMfaChallenge(challenge);
            throw new MfaRequiredError(undefined, { mfaToken: errorData.mfaToken, availableMethods, mfaEnrollment: enrollment, userId });
          }
          if (errorData.error === 'EmailVerificationRequired') {
            // #1298 J1: an interrupt, not a failed sign-in. Keep its type so the
            // form can send the visitor to verify instead of showing a credential error.
            throw new EmailVerificationRequiredError(undefined, {
              userId: typeof errorData.userId === 'string' ? errorData.userId : undefined,
              email: typeof errorData.email === 'string' ? errorData.email : undefined,
            });
          }
          throw new AuthError(errorData.message || errorData.detail || 'Sign-in failed', {
            type: typeof errorData.error === 'string' ? errorData.error : undefined,
            status: response.status,
          });
        }

        const data = (await response.json()) as { url?: unknown };

        /* v8 ignore start */
        try {
          window.sessionStorage.removeItem(MFA_CHALLENGE_STORAGE_KEY);
        } catch {
          /* storage unavailable */
        }
        /* v8 ignore stop */

        // If the response has a URL (OAuth redirect)
        if (typeof data.url === 'string' && data.url) {
          window.location.href = data.url;
          return;
        }

        // Update session context
        if (sessionContext) {
          await sessionContext.update();
        }

        // Null the challenge only AFTER assigning location: a state update
        // paints the no-challenge notice before the browser commits the
        // navigation (the /sign-in/2fa "blink").
        if (redirect && redirectTo) {
          window.location.href = redirectTo;
          return;
        }

        setMfaChallenge(null);
      } catch (err) {
        const authError = err instanceof Error ? err : new Error('Sign-in failed');
        setError(authError);
        throw authError;
      } finally {
        setIsLoading(false);
      }
    },
    [getCSRFToken, sessionContext],
  );

  /**
   * Sign up
   */
  const signUp = useCallback(
    async (credentials: {
      username: string;
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
      tenantId?: string;
      turnstileToken?: string;
      guestAccessToken?: string;
      redirectTo?: string;
      redirect?: boolean;
    }): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const csrfToken = await getCSRFToken();
        const { redirectTo, redirect = true, ...signUpData } = credentials;

        const response = await fetch(`${basePathRef.current}/signup`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...signUpData,
            csrfToken,
          }),
        });

        csrfTokenRef.current = null;

        if (!response.ok) {
          const errorData = (await response.json().catch(() => ({}))) as AuthErrorResponse;
          throw new Error(errorData.message || errorData.detail || 'Sign-up failed');
        }

        if (onRegistered) {
          try {
            const account = (await response.json()) as { user?: { id?: unknown } };
            const id = account?.user?.id;
            if (typeof id === 'string' && id.trim()) onRegistered(id);
          } catch {
            // An observer or missing response body must never block registration.
          }
        }

        // Update session context
        if (sessionContext) {
          await sessionContext.update();
        }

        if (redirect && redirectTo) {
          window.location.href = redirectTo;
        }
      } catch (err) {
        const authError = err instanceof Error ? err : new Error('Sign-up failed');
        setError(authError);
        throw authError;
      } finally {
        setIsLoading(false);
      }
    },
    [getCSRFToken, onRegistered, sessionContext],
  );

  /**
   * Sign out
   */
  const signOut = useCallback(
    async (signOutOptions?: { redirectTo?: string; redirect?: boolean }): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const csrfToken = await getCSRFToken();
        const { redirectTo, redirect = true } = signOutOptions ?? {};

        const response = await fetch(`${basePathRef.current}/signout`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ csrfToken }),
        });

        csrfTokenRef.current = null;

        if (!response.ok) {
          throw new Error('Sign-out failed');
        }

        // Broadcast sign-out to other tabs
        // (SessionProvider will handle this via the BroadcastChannel)

        // Update session context
        if (sessionContext) {
          await sessionContext.update();
        }

        if (redirect) {
          window.location.href = redirectTo ?? '/';
        }
      } catch (err) {
        const authError = err instanceof Error ? err : new Error('Sign-out failed');
        setError(authError);
        throw authError;
      } finally {
        setIsLoading(false);
      }
    },
    [getCSRFToken, sessionContext],
  );

  const clearError = useCallback(() => setError(null), []);

  const clearMfa = useCallback(() => {
    /* v8 ignore start */
    try {
      window.sessionStorage.removeItem(MFA_CHALLENGE_STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
    /* v8 ignore stop */
    setMfaChallenge(null);
    setError(null);
  }, []);

  return {
    mfaChallenge,
    clearMfa,
    signIn,
    signUp,
    signOut,
    isLoading,
    error,
    clearError,
  };
}
