// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CredentialsProviderConfig } from "@game-guild/client";

const state = vi.hoisted(() => ({
  cookie: "encrypted-session" as string | undefined,
  cookieSet: vi.fn(),
  cookieRead: vi.fn(),
  processSession: vi.fn(),
  encodeSession: vi.fn(),
  sharedAuth: vi.fn(),
  proxy: vi.fn(),
  signUp: vi.fn(),
  verifyTurnstile: vi.fn(async () => ({ success: true })),
  passwordAuthorize: vi.fn(async () => null),
}));

vi.mock("react", async (importOriginal) => ({
  ...await importOriginal<typeof import("react")>(),
  // Model the request-bound React cache so parallel server readers share one
  // session evaluation. Each test imports a fresh module/request scope.
  cache: (reader: () => unknown) => {
    let result: unknown;
    let started = false;
    return () => {
      if (!started) {
        started = true;
        result = reader();
      }
      return result;
    };
  },
}));

vi.mock("next/headers", () => ({
  cookies: state.cookieRead,
}));

vi.mock("@game-guild/client", () => ({
  GameGuildAuth: (config: Record<string, unknown>) => ({
    config: { ...config, cookies: { name: "gameguild", secure: false } },
    handlers: { GET: vi.fn(), POST: vi.fn() },
    auth: state.sharedAuth,
    signIn: vi.fn(),
    signOut: vi.fn(),
    signUp: state.signUp,
    update: vi.fn(),
  }),
  CredentialsProvider: (options?: Pick<CredentialsProviderConfig, "authorize">) => ({
    id: "credentials", name: "Credentials", type: "credentials",
    authorize: options?.authorize ?? state.passwordAuthorize,
  }),
  GoogleProvider: vi.fn(),
  DiscordProvider: vi.fn(),
  processSession: state.processSession,
  encodeSession: state.encodeSession,
  resolveCookieOptions: (options: unknown) => options,
  SessionStore: class {
    read(get: (name: string) => string | undefined) {
      return get("gameguild.session-token") ?? null;
    }
    write(value: string, set: (name: string, value: string, options: object) => void) {
      set("gameguild.session-token", value, { httpOnly: true, path: "/" });
    }
    delete(set: (name: string, value: string, options: object) => void) {
      set("gameguild.session-token", "", { httpOnly: true, path: "/", maxAge: 0 });
    }
  },
}));

vi.mock("@/lib/antibot/turnstile", () => ({ verifyTurnstileToken: state.verifyTurnstile }));

describe("request-bound authentication readers", () => {
  it("leaves the sign-in CAPTCHA unconsumed for the API admission threshold", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", crypto.randomUUID());
    try {
      const { authConfig } = await import("./auth");
      const provider = authConfig.providers.find((candidate) => candidate.type === "credentials");
      if (!provider || provider.type !== "credentials") throw new Error("Missing credentials provider");
      const credentials = {
        email: "reader@example.invalid", password: crypto.randomUUID(), turnstileToken: crypto.randomUUID(),
      };
      const request = new Request("http://web.example/api/auth/signin");
      await provider.authorize(credentials, request);
      expect(state.passwordAuthorize).toHaveBeenCalledWith(credentials, request);
      expect(state.verifyTurnstile).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it("forwards the fresh sign-up CAPTCHA without consuming its one-time proof in the web layer", async () => {
    const authModule = await import("./auth");
    const credentials = {
      username: "reader", email: "reader@example.invalid", password: crypto.randomUUID(), turnstileToken: crypto.randomUUID(),
    };
    await authModule.signUp(credentials, { redirect: false });
    expect(state.signUp).toHaveBeenCalledWith(credentials, { redirect: false });
    expect(state.verifyTurnstile).not.toHaveBeenCalled();
  });
  const session = { user: { id: "member-id" }, tenantId: "owned-tenant" };
  const token = { accessToken: "opaque-access-token" };

  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    state.cookie = "encrypted-session";
    state.cookieSet.mockReset();
    state.cookieRead.mockResolvedValue({
      get: () => state.cookie === undefined ? undefined : { value: state.cookie },
      set: state.cookieSet,
    });
    state.processSession.mockResolvedValue({ session, token, updated: false });
    state.encodeSession.mockResolvedValue("rotated-encrypted-session");
    // The shared library's dynamic next/headers import is unavailable in the
    // standalone RSC runtime; its explicit-request proxy path still works.
    state.sharedAuth.mockImplementation((handler: unknown) => handler ? state.proxy : Promise.resolve(null));
    state.proxy.mockResolvedValue(new Response("proxy-response"));
  });

  it("auth() reads the same request-bound session as getSession()", async () => {
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBe(session);
    expect(await authModule.getSession()).toBe(session);
    expect(state.sharedAuth).not.toHaveBeenCalled();
  });

  it("parallel session, token, and tenant reads process one encrypted cookie", async () => {
    const authModule = await import("./auth");
    const [currentSession, currentToken, context] = await Promise.all([
      authModule.auth(), authModule.getToken(), authModule.getRequestAuthContext(),
    ]);
    expect(currentSession).toBe(session);
    expect(currentToken).toBe(token.accessToken);
    expect(context).toEqual({ session, token: token.accessToken, tenantId: session.tenantId });
    expect(state.cookieRead).toHaveBeenCalledTimes(1);
    expect(state.processSession).toHaveBeenCalledTimes(1);
  });

  it("auth(handler) keeps the shared explicit-request proxy wrapper", async () => {
    const authModule = await import("./auth");
    const handler = vi.fn(() => new Response("handler-response"));
    expect(authModule.auth(handler)).toBe(state.proxy);
    expect(state.sharedAuth).toHaveBeenCalledWith(handler);
    expect(state.cookieRead).not.toHaveBeenCalled();
    expect(state.processSession).not.toHaveBeenCalled();
  });

  describe("authorized callback (proxy route gate)", () => {
    const authorizedFor = async (pathname: string, auth: unknown) => {
      const { authConfig } = await import("./auth");
      const callbacks = authConfig.callbacks as {
        authorized: (params: { auth: unknown; request: Request }) => boolean;
      };
      return callbacks.authorized({ auth, request: new Request(`http://web.example${pathname}`) });
    };

    it("allows anonymous access to public and auth surfaces", async () => {
      for (const pathname of ["/", "/pricing", "/sign-in", "/legal/terms", "/learn/courses/x"]) {
        expect(await authorizedFor(pathname, null)).toBe(true);
      }
    });

    it("denies anonymous access to protected roots, locale prefixed or not", async () => {
      for (const pathname of ["/feed", "/workspace/x", "/pt-BR/console", "/en-US/my/settings", "/testing-lab"]) {
        expect(await authorizedFor(pathname, null)).toBe(false);
      }
    });

    it("allows authenticated sessions on protected roots", async () => {
      expect(await authorizedFor("/feed", session)).toBe(true);
      expect(await authorizedFor("/pt-BR/workspace", session)).toBe(true);
    });
  });

  describe("jwt callback (session update, #1298 J1)", () => {
    const token = {
      user: { id: "u1", email: "member@example.com", emailVerified: false },
      accessToken: "access-token",
      refreshToken: "refresh-token",
      accessTokenExpires: 1,
      tenantId: "tenant-1",
    };

    const jwtFor = async (params: {
      trigger?: "signIn" | "signUp" | "update";
      session?: { user?: unknown; tenantId?: string };
    }) => {
      const { authConfig } = await import("./auth");
      const callbacks = authConfig.callbacks as {
        jwt: (params: {
          token: typeof token;
          trigger?: "signIn" | "signUp" | "update";
          session?: { user?: unknown; tenantId?: string };
        }) => typeof token | Promise<typeof token>;
      };
      return callbacks.jwt({ token, ...params });
    };

    it("merges the user handed to update() into the session token, so a change is not dropped", async () => {
      const updated = await jwtFor({
        trigger: "update",
        session: { user: { ...token.user, emailVerified: true } },
      });

      expect(updated).toEqual({ ...token, user: { ...token.user, emailVerified: true } });
    });

    it("lets update() change only the boolean emailVerified verdict, never identity or claims (#1570)", async () => {
      const updated = await jwtFor({
        trigger: "update",
        session: {
          user: {
            ...token.user,
            id: "attacker",
            roles: ["SystemAdmin"],
            permissions: ["permissions:manage"],
            email: "attacker@example.com",
          },
        },
      });

      expect(updated).toEqual({ ...token, user: token.user });
    });

    it("ignores a non-boolean emailVerified instead of writing it into the token", async () => {
      const updated = await jwtFor({
        trigger: "update",
        session: { user: { ...token.user, emailVerified: "yes" } },
      });

      expect(updated).toBe(token);
    });

    it("leaves the user alone when an update carries no user, such as a tenant switch", async () => {
      const updated = await jwtFor({ trigger: "update", session: { tenantId: "tenant-2" } });

      expect(updated).toBe(token);
    });

    it("is a pass-through for every other trigger", async () => {
      for (const trigger of ["signIn", "signUp"] as const) {
        expect(await jwtFor({ trigger, session: { user: { id: "someone-else" } } })).toBe(token);
      }
    });
  });

  it("a request without a cookie remains anonymous", async () => {
    state.cookie = undefined;
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBeNull();
    expect(await authModule.getToken()).toBeNull();
    expect(state.processSession).not.toHaveBeenCalled();
  });

  it("an invalid encrypted cookie remains anonymous", async () => {
    state.processSession.mockResolvedValue({ session: null, token: null, updated: false });
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBeNull();
    expect(await authModule.getRequestAuthContext()).toEqual({ session: null, token: null, tenantId: null });
    expect(state.processSession).toHaveBeenCalledTimes(1);
  });

  it("a readable refreshed session survives a read-only RSC cookie store", async () => {
    state.processSession.mockResolvedValue({ session, token, updated: true });
    state.cookieSet.mockImplementation(() => { throw new Error("RSC cookies are read-only"); });
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBe(session);
    expect(await authModule.getToken()).toBe(token.accessToken);
    expect(state.encodeSession).toHaveBeenCalledTimes(1);
    expect(state.processSession).toHaveBeenCalledTimes(1);
  });

  it("a writable request persists the refreshed cookie once", async () => {
    state.processSession.mockResolvedValue({ session, token, updated: true });
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBe(session);
    expect(await authModule.getSession()).toBe(session);
    expect(state.cookieSet).toHaveBeenCalledExactlyOnceWith(
      "gameguild.session-token", "rotated-encrypted-session", { httpOnly: true, path: "/" },
    );
  });

  it("concurrent rotations across uncached reads perform a single cookie write", async () => {
    state.processSession.mockResolvedValue({ session, token, updated: true });
    const authModule = await import("./auth");
    const [a, b] = await Promise.all([
      authModule.readSessionUnCached(),
      authModule.readSessionUnCached(),
    ]);

    expect(a).toBe(session);
    expect(b).toBe(session);
    // Two parallel rotations, one write — the losing writer would persist an
    // already-revoked refresh token.
    expect(state.processSession).toHaveBeenCalledTimes(2);
    expect(state.encodeSession).toHaveBeenCalledTimes(1);
    expect(state.cookieSet).toHaveBeenCalledExactlyOnceWith(
      "gameguild.session-token", "rotated-encrypted-session", { httpOnly: true, path: "/" },
    );
  });

  it("unrelated concurrent requests each persist their own rotated cookie", async () => {
    state.processSession.mockResolvedValue({ session, token, updated: true });
    const authModule = await import("./auth");
    const storeA = {
      get: () => ({ value: state.cookie }),
      set: state.cookieSet,
    };
    const storeB = {
      get: () => ({ value: state.cookie }),
      set: state.cookieSet,
    };
    state.cookieRead.mockReset()
      .mockResolvedValueOnce(storeA)
      .mockResolvedValueOnce(storeA)
      .mockResolvedValueOnce(storeB)
      .mockResolvedValueOnce(storeB);

    const [a1, a2, b1, b2] = await Promise.all([
      authModule.readSessionUnCached(),
      authModule.readSessionUnCached(),
      authModule.readSessionUnCached(),
      authModule.readSessionUnCached(),
    ]);

    expect(a1).toBe(session);
    expect(a2).toBe(session);
    expect(b1).toBe(session);
    expect(b2).toBe(session);
    // One write per request: unrelated requests must not suppress each
    // other's cookie writes via the shared single-flight guard.
    expect(state.cookieSet).toHaveBeenCalledTimes(2);
  });

  it("a writable request removes an invalidated session cookie once", async () => {
    state.processSession.mockResolvedValue({ session: null, token: null, updated: false });
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBeNull();
    expect(await authModule.getToken()).toBeNull();
    expect(state.cookieSet).toHaveBeenCalledExactlyOnceWith(
      "gameguild.session-token", "", { httpOnly: true, path: "/", maxAge: 0 },
    );
  });

  it("an invalidated session stays anonymous in a read-only RSC store", async () => {
    state.processSession.mockResolvedValue({ session: null, token: null, updated: false });
    state.cookieSet.mockImplementation(() => { throw new Error("RSC cookies are read-only"); });
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBeNull();
    expect(await authModule.getRequestAuthContext()).toEqual({ session: null, token: null, tenantId: null });
    expect(state.cookieSet).toHaveBeenCalledTimes(1);
    expect(state.processSession).toHaveBeenCalledTimes(1);
  });

  it("a read-only RSC store never rotates the refresh token", async () => {
    state.cookieSet.mockImplementation(() => { throw new Error("RSC cookies are read-only"); });
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBe(session);
    expect(state.processSession).toHaveBeenCalledExactlyOnceWith(
      "encrypted-session",
      expect.anything(),
      expect.objectContaining({ allowRefresh: expect.any(Function) }),
    );
    const options = state.processSession.mock.calls[0][2] as { allowRefresh: () => boolean };
    expect(options.allowRefresh()).toBe(false);
  });

  it("a writable request allows refresh rotation", async () => {
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBe(session);
    const options = state.processSession.mock.calls[0][2] as { allowRefresh: () => boolean };
    expect(options.allowRefresh()).toBe(true);
    expect(state.cookieSet).toHaveBeenCalledWith(
      "gameguild.session-token", "encrypted-session", { httpOnly: true, path: "/" },
    );
  });

  it("the persistence probe runs at most once per cookie store", async () => {
    const authModule = await import("./auth");
    expect(await authModule.auth()).toBe(session);
    const options = state.processSession.mock.calls[0][2] as { allowRefresh: () => boolean };
    expect(options.allowRefresh()).toBe(true);
    expect(options.allowRefresh()).toBe(true);
    expect(state.cookieSet).toHaveBeenCalledTimes(1);
  });

  it("a probe never clobbers a sibling's rotated cookie on the same store", async () => {
    const authModule = await import("./auth");
    // Sibling reader completes a rotation on this store first: the probe path
    // must not rewrite the pre-rotation encrypted value.
    expect(await authModule.readSessionUnCached()).toBe(session);
    expect(state.cookieSet).not.toHaveBeenCalledWith(
      "gameguild.session-token", "encrypted-session", { httpOnly: true, path: "/" },
    );
  });
});
