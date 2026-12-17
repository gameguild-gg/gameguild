import { cache } from "react";
import {
  GameGuildAuth,
  CredentialsProvider,
  GoogleProvider,
  DiscordProvider,
  GitHubProvider,
  processSession,
  encodeSession,
  SessionStore,
  resolveCookieOptions,
  type Session,
} from "@game-guild/client";
import { cookies } from "next/headers";
import { createSharedAuthCookieConfig } from "@/lib/auth/cross-domain-auth";
import { isProtectedPath } from "@/lib/auth/protected-routes";
import { createMagicLinkCredentialsAuthorize } from "@/lib/auth/magic-link-credentials";
import { createEmailCodeCredentialsAuthorize } from "@/lib/auth/email-code-credentials";
import { createWeb3CredentialsAuthorize } from "@/lib/auth/web3-credentials";

const passwordCredentials = CredentialsProvider();
const apiUrl =
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080";

const result = GameGuildAuth({
  providers: [
    CredentialsProvider({
      authorize: createWeb3CredentialsAuthorize(
        createMagicLinkCredentialsAuthorize(
          createEmailCodeCredentialsAuthorize(
            // The API applies the failed-attempt CAPTCHA threshold and consumes
            // the one-time proof. Forward it without verifying it here first.
            passwordCredentials.authorize,
            apiUrl,
          ),
          apiUrl,
        ),
        apiUrl,
      ),
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    ...(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET
      ? [
          DiscordProvider({
            clientId: process.env.DISCORD_CLIENT_ID,
            clientSecret: process.env.DISCORD_CLIENT_SECRET,
          }),
        ]
      : []),
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? [
          GitHubProvider({
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  pages: {
    // Callback failures redirect here with ?error=; the page renders it inline.
    error: "/sign-in",
  },
  callbacks: {
    // Proxy-level route gate (auth expiry UX): anonymous access to protected
    // roots bounces to /sign-in with a callbackUrl before the first render.
    // Public, auth, legal and api surfaces pass through — they own their own
    // finer-grained guards, and the (social)/(dashboards) layouts remain as
    // the fallback when this proxy check misses.
    authorized: ({ auth, request }) => {
      if (!isProtectedPath(new URL(request.url).pathname)) return true;
      return !!auth;
    },
    // update() hands the caller's session data to this callback; the default
    // one returns the token untouched, so the change would be dropped. The
    // session payload is client-supplied, so only the boolean emailVerified
    // verdict is trusted to flow back into the signed token (#1570): id,
    // roles, permissions and every other field would let a signed-in browser
    // forge its own token claims.
    jwt: ({ token, trigger, session }) => {
      if (trigger !== "update" || !session?.user) return token;
      const emailVerified = (session.user as { emailVerified?: unknown })
        .emailVerified;
      return typeof emailVerified === "boolean"
        ? { ...token, user: { ...token.user, emailVerified } }
        : token;
    },
  },
  apiUrl,
  secret:
    process.env.AUTH_SECRET ||
    (process.env.NEXT_PHASE === "phase-production-build"
      ? "build-time-placeholder-not-used-at-runtime"
      : process.env.NODE_ENV === "development"
        ? "game-guild-web-local-development-secret"
        : undefined),
  debug: process.env.NODE_ENV === "development",
  cookies: createSharedAuthCookieConfig({
    authCookieDomain: process.env.AUTH_COOKIE_DOMAIN,
    authCookieSecure: process.env.AUTH_COOKIE_SECURE,
    nodeEnv: process.env.NODE_ENV,
  }),
});

// Sign-up forwards the single-use CAPTCHA to the API, which owns verification.
// Consuming it here would make the API reject the same proof as a replay.
export const { handlers, signIn, signOut, update, signUp } = result;

export const authConfig = result.config;

type AuthProxyHandler = Parameters<typeof result.auth>[0];

// All server readers use the same request-bound Next cookie context. The
// explicit-request proxy wrapper still belongs to the shared auth library.
export function auth(): Promise<Session | null>;
export function auth(handler: AuthProxyHandler): ReturnType<typeof result.auth>;
export function auth(handler?: AuthProxyHandler) {
  return handler ? result.auth(handler) : getSession();
}

// Single-flight guard for refresh-token rotation: concurrent readers within
// ONE request rotating in parallel would present already-revoked tokens (one
// cookie write wins; the sibling's token is revoked). The guard is keyed by the
// per-request cookie store (Next returns a fresh store object per request), so
// unrelated concurrent requests never suppress each other's cookie writes.
const requestRotations = new WeakMap<object, Promise<void>>();

// Probe result per request-bound cookie store: the probe writes the current
// cookie value, so it must run at most once per store.
const persistableStores = new WeakMap<object, boolean>();

// A read-only RSC cookie store cannot persist a rotated refresh token, and the
// backend revokes the presented one on every refresh. Rotating there would
// strand the browser on a revoked token (replay containment kills the session
// family), so persistence is probed by rewriting the current cookie value —
// a no-op on writable stores, a throw on sealed RSC stores.
function canPersistCookies(
  cookieStore: Awaited<ReturnType<typeof cookies>>,
  sessionStore: SessionStore,
  encrypted: string,
): boolean {
  const cached = persistableStores.get(cookieStore);
  if (cached !== undefined) return cached;
  // A sibling reader already rotated on this store — the probe would clobber
  // the freshly rotated cookie with the now-revoked value.
  if (requestRotations.has(cookieStore)) return true;
  try {
    sessionStore.write(encrypted, (name, value, options) =>
      cookieStore.set(name, value, options),
    );
    persistableStores.set(cookieStore, true);
    return true;
  } catch {
    persistableStores.set(cookieStore, false);
    return false;
  }
}

async function readCurrentSession() {
  const cookieStore = await cookies();
  const cookieOptions = resolveCookieOptions(
    authConfig.cookies,
    authConfig.cookies.secure,
  );
  const sessionStore = new SessionStore(cookieOptions);
  const encrypted = sessionStore.read((name) => cookieStore.get(name)?.value);

  if (!encrypted) {
    return { session: null, token: null };
  }

  const { session, token, updated } = await processSession(
    encrypted,
    authConfig,
    {
      allowRefresh: () =>
        canPersistCookies(cookieStore, sessionStore, encrypted),
    },
  );

  if (updated && token) {
    const write = async () => {
      try {
        const newEncrypted = await encodeSession(token, authConfig);
        sessionStore.write(newEncrypted, (name, value, options) =>
          cookieStore.set(name, value, options),
        );
      } catch {
        // Server Components can read a valid refreshed session even when the
        // response context cannot persist its rotated cookie.
      }
    };

    // A concurrent rotation on this request's cookie store already wrote;
    // skip writing our possibly-stale cookie — the sibling write is
    // authoritative.
    const prior = requestRotations.get(cookieStore);
    if (prior) {
      await prior;
    } else {
      const rotation = write().finally(() => {
        requestRotations.delete(cookieStore);
      });
      requestRotations.set(cookieStore, rotation);
      await rotation;
    }
  }

  if (!session) {
    try {
      sessionStore.delete((name, value, options) => cookieStore.set(name, value, options));
    } catch {
      // Read-only Server Components still return an anonymous authentication state.
    }
  }

  return { session, token };
}

// Server Components must read Next's request-bound cookie store directly.
// The shared auth helper uses a dynamic next/headers import that is unavailable
// in the standalone RSC runtime, while the proxy continues to use auth().
/**
 * Resolves the complete authentication state once for the active request.
 *
 * Keeping the session, token, and tenant together prevents parallel API
 * clients from observing different rotations of the same session cookie.
 */
export const getRequestAuthContext = cache(async () => {
  const { session, token } = await readCurrentSession();
  return {
    session,
    token: token?.accessToken ?? null,
    tenantId: session?.tenantId ?? null,
  };
});

export async function getSession() {
  return (await getRequestAuthContext()).session;
}

export async function getToken(): Promise<string | null> {
  return (await getRequestAuthContext()).token;
}

/**
 * Uncached session read for the post-MFA rotation race (issue #864): the
 * cached getRequestAuthContext is memoized per request, so a layout guard
 * retry through auth() would replay the first (null) result. This re-reads
 * the session cookie store directly, bypassing the memoization.
 */
export async function readSessionUnCached(): Promise<Session | null> {
  const { session } = await readCurrentSession();
  return session;
}
