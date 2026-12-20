'use client';

import { createBrowserApiClient } from '@/lib/api/browser-client';
import { useCallback, useEffect, useState } from 'react';

/** The v1 session-state projection of GET /v1/auth/session-state (issue #221). */
export type AuthSessionState = Readonly<{
  userId: string;
  sessionId: string | null;
  sessionValid: boolean;
  sessionExpiresAtUtc: string | null;
  sessionLastUsedAtUtc: string | null;
  sessionTerminationReason: string | null;
  tokenVersion: number | null;
  tokenRevoked: boolean | null;
  activeSessionCount: number;
  mfaEnrolled: boolean;
  mfaVerifiedInCurrentToken: boolean;
}>;

function sessionStateError(error: { status: number; message: string; metadata?: Record<string, unknown> }): string {
  const problem = error.metadata?.problem as { error?: unknown; detail?: unknown } | undefined;
  const message = problem?.error ?? problem?.detail;
  return typeof message === 'string' ? message : `Session state unavailable (${error.status || error.message}).`;
}

export type UseAuthStateResult = Readonly<{
  state: AuthSessionState | null;
  error: string | null;
  loading: boolean;
  refresh: () => Promise<void>;
}>;

/**
 * useAuthState (issue #221): surfaces the authenticated caller's own session state —
 * validity, expiry, token version, active-session count and MFA enrollment — through the
 * same-origin /api/auth/session-state proxy. The request is never cached.
 *
 * Issue #106 phase 1: server components can pass the session state they
 * already fetched (via the generated auth module) as `initialState`; the hook
 * then skips the mount fetch and only re-reads on explicit refresh.
 */
export function useAuthState(initialState?: AuthSessionState | null): UseAuthStateResult {
  const [state, setState] = useState<AuthSessionState | null>(initialState ?? null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(initialState == null);

  const load = useCallback(async (): Promise<void> => {
    setError(null);
    setLoading(true);
    try {
      const result = await createBrowserApiClient().request<AuthSessionState>({
        method: 'GET',
        path: '/api/auth/session-state',
        cache: 'no-store',
      });
      if (!result.ok) throw new Error(sessionStateError(result.error));
      if (typeof result.data !== 'object' || result.data === null) {
        throw new Error('Session state unavailable.');
      }
      setState(result.data);
    } catch (cause) {
      setState(null);
      setError(cause instanceof Error ? cause.message : 'Session state unavailable.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial synchronization with the session-state endpoint. All state updates happen
  // after the first await, never synchronously during the effect body. Skipped when
  // a server component already supplied the state (issue #106 phase 1).
  useEffect(() => {
    if (initialState != null) return;
    let cancelled = false;
    void (async () => {
      try {
        const result = await createBrowserApiClient().request<AuthSessionState>({
          method: 'GET',
          path: '/api/auth/session-state',
          cache: 'no-store',
        });
        if (cancelled) return;
        if (!result.ok) throw new Error(sessionStateError(result.error));
        if (typeof result.data !== 'object' || result.data === null) {
          throw new Error('Session state unavailable.');
        }
        setState(result.data);
      } catch (cause) {
        if (cancelled) return;
        setState(null);
        setError(cause instanceof Error ? cause.message : 'Session state unavailable.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialState]);

  return { state, error, loading, refresh: load };
}
