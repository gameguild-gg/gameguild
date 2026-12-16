// @vitest-environment node

import { NextRequest } from "next/server";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { routeRequest } from "./proxy";
import nextConfig from "../next.config";

describe("worker isolation headers", () => {
  it.each([
    "/_next/static/chunks/turbopack-worker-%5Bclient-fs%5D__next_static_chunks_1_hyozqcdxgqf._.js",
    "/_next/static/chunks/turbopack-worker-next-version.js",
    "/_next/static/chunks/emception-toolchain-headless.hash.js",
    "/_next/static/chunks/pyodide-runtime.hash.js",
  ])("allows an isolated activity to boot %s", async (path) => {
    const response = await unstable_getResponseFromNextConfig({
      url: `http://localhost:3000${path}`,
      nextConfig,
    });
    expect(response.headers.get("cross-origin-embedder-policy")).toBe("credentialless");
  });

  it.each([
    "/sign-in",
    "/learn/courses/example/lessons/video",
    "/_next/static/chunks/page.hash.js",
  ])("does not broaden isolation to %s", async (path) => {
    const response = await unstable_getResponseFromNextConfig({
      url: `http://localhost:3000${path}`,
      nextConfig,
    });
    expect(response.headers.get("cross-origin-embedder-policy")).toBeNull();
  });
});

describe("GameGuild internationalization proxy", () => {
  it("preserves the RSC headers needed by the production proxy", () => {
    expect(nextConfig.skipProxyUrlNormalize).toBe(true);
  });
  it("keeps the default locale internal for an unprefixed route", () => {
    const response = routeRequest(
      new NextRequest(
        "https://gameguild.gg/learn/courses/game-ai/content?module=2",
        { headers: { "accept-language": "en-US" } },
      ),
    );

    expect(response.headers.get("x-middleware-rewrite")).toBe(
      "https://gameguild.gg/en-US/learn/courses/game-ai/content?module=2",
    );
    expect(response.headers.get("location")).toBeNull();
  });

  it("forwards the browser-visible path (issue #864 callbackUrl source) to server components", () => {
    const response = routeRequest(
      new NextRequest(
        "https://gameguild.gg/workspace/settings/security?section=mfa",
      ),
    );

    expect(response.headers.get("x-middleware-request-x-gameguild-path")).toBe(
      "/workspace/settings/security?section=mfa",
    );
  });

  it("strips the default locale prefix from the forwarded public path", () => {
    const response = routeRequest(
      new NextRequest("https://gameguild.gg/en-US/workspace?view=list"),
    );

    expect(response.headers.get("location")).toBe("https://gameguild.gg/workspace?view=list");
  });

  it("forwards the public path on the internal RSC rewrite of a default-locale route", () => {
    const response = routeRequest(new NextRequest("https://gameguild.gg/en-US/sign-in?redirectTo=%2Ffeed&_rsc=x", {
      headers: { rsc: "1", "next-router-prefetch": "1" },
    }));

    expect(response.headers.get("x-middleware-request-x-gameguild-path")).toBe(
      "/sign-in?redirectTo=%2Ffeed&_rsc=x",
    );
  });

  it("forwards the public path (locale-stripped) for non-default locales", () => {
    const response = routeRequest(
      new NextRequest("https://gameguild.gg/pt-BR/workspace/settings/security"),
    );

    expect(response.headers.get("x-middleware-request-x-gameguild-path")).toBe(
      "/workspace/settings/security",
    );
    expect(response.headers.get("x-middleware-override-headers")?.split(",")).toContain("x-gameguild-path");
  });

  it("removes an explicit default-locale prefix", () => {
    const response = routeRequest(
      new NextRequest("https://gameguild.gg/en-US/projects?view=grid"),
    );

    expect(response.headers.get("location")).toBe(
      "https://gameguild.gg/projects?view=grid",
    );
  });

  it.each([
    "/en-US?_rsc=public-root",
    "/en-US/sign-in?redirectTo=%2Ffeed&_rsc=public-sign-in",
    "/en-US/projects?_rsc=public-projects",
  ])("serves the internal default-locale RSC request %s without a canonical redirect", (path) => {
    const response = routeRequest(new NextRequest(`https://gameguild.gg${path}`, {
      headers: { rsc: "1", "next-router-prefetch": "1" },
    }));

    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-rewrite")).toBe(`https://gameguild.gg${path}`);
    expect(response.headers.get("x-middleware-request-x-next-intl-locale")).toBe("en-US");
    expect(response.headers.get("x-middleware-request-x-gameguild-internal-locale-rewrite")).toBe("1");
  });

  it.each(["0", "true"])("keeps HTML canonicalization when the RSC header is %s", (rsc) => {
    const response = routeRequest(new NextRequest("https://gameguild.gg/en-US/projects?_rsc=query-only", {
      headers: { rsc },
    }));

    expect(response.headers.get("location")).toBe("https://gameguild.gg/projects?_rsc=query-only");
  });

  it.each([
    "/workspace/teams/new-team",
    "/workspace/projects/new-project",
  ])("rewrites a Server Action redirect to %s despite the inherited marker", (path) => {
    const response = routeRequest(
      new NextRequest(`https://gameguild.gg${path}?created=1`, {
        headers: {
          "x-gameguild-internal-locale-rewrite": "1",
          "x-next-intl-locale": "en-US",
        },
      }),
    );

    expect(response.headers.get("x-middleware-rewrite")).toBe(
      `https://gameguild.gg/en-US${path}?created=1`,
    );
    expect(response.headers.get("location")).toBeNull();
  });

  it("does not canonicalize an already rewritten internal locale route", () => {
    const response = routeRequest(
      new NextRequest("https://gameguild.gg/en-US/workspace/teams/new-team", {
        headers: { "x-gameguild-internal-locale-rewrite": "1" },
      }),
    );

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("preserves an explicitly selected non-default locale", () => {
    const response = routeRequest(
      new NextRequest(
        "https://gameguild.gg/pt-BR/learn/courses/game-ai/grades",
      ),
    );

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    expect(response.headers.get("location")).toBeNull();
  });

  it("keeps the root on the public page so signed-in members get the /feed redirect", () => {
    const response = routeRequest(new NextRequest("https://gameguild.gg/"));

    expect(response.headers.get("x-middleware-rewrite")).toBe(
      "https://gameguild.gg/en-US",
    );
    expect(response.headers.get("location")).toBeNull();
  });

  it("serves the social feed at /feed through an internal default-locale rewrite", () => {
    const response = routeRequest(
      new NextRequest("https://gameguild.gg/feed?tab=following"),
    );

    expect(response.headers.get("x-middleware-rewrite")).toBe(
      "https://gameguild.gg/en-US/feed?tab=following",
    );
    expect(response.headers.get("location")).toBeNull();
  });

  it("canonicalizes the legacy social URL to /feed", () => {
    const response = routeRequest(
      new NextRequest("https://gameguild.gg/social?tab=playtests"),
    );

    expect(response.headers.get("location")).toBe(
      "https://gameguild.gg/feed?tab=playtests",
    );
  });

  it("preserves the legacy default-locale social redirect for RSC", () => {
    const response = routeRequest(new NextRequest("https://gameguild.gg/en-US/social?tab=playtests", {
      headers: { rsc: "1", "next-router-prefetch": "1" },
    }));

    expect(response.headers.get("location")).toBe("https://gameguild.gg/feed?tab=playtests");
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
  });

  describe("automatic locale detection (issue #92)", () => {
    it("redirects a first-time pt-BR visitor to the prefixed locale route", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/learn/courses/game-ai/content?module=2", {
          headers: { "accept-language": "pt-BR,pt;q=0.9,en;q=0.8" },
        }),
      );

      expect(response.headers.get("location")).toBe(
        "https://gameguild.gg/pt-BR/learn/courses/game-ai/content?module=2",
      );
      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    });

    it("redirects the site root for a pt-BR browser", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/", {
          headers: { "accept-language": "pt-BR" },
        }),
      );

      expect(response.headers.get("location")).toBe("https://gameguild.gg/pt-BR");
    });

    it("maps a bare or regionally-variant Portuguese header onto pt-BR", () => {
      expect(
        routeRequest(
          new NextRequest("https://gameguild.gg/feed", { headers: { "accept-language": "pt" } }),
        ).headers.get("location"),
      ).toBe("https://gameguild.gg/pt-BR/feed");

      expect(
        routeRequest(
          new NextRequest("https://gameguild.gg/feed", { headers: { "accept-language": "pt-PT,pt;q=0.9" } }),
        ).headers.get("location"),
      ).toBe("https://gameguild.gg/pt-BR/feed");
    });

    it("serves an unsupported browser locale in the default locale (issue #99 German report)", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/feed?tab=following", {
          headers: { "accept-language": "de-DE,de;q=0.9,en;q=0.8" },
        }),
      );

      expect(response.headers.get("location")).toBeNull();
      expect(response.headers.get("x-middleware-rewrite")).toBe(
        "https://gameguild.gg/en-US/feed?tab=following",
      );
    });

    it("lets the stored preference override browser detection (issue #99)", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/workspace/settings/security", {
          headers: {
            "accept-language": "pt-BR,pt;q=0.9",
            cookie: "NEXT_LOCALE=en-US",
          },
        }),
      );

      expect(response.headers.get("location")).toBeNull();
      expect(response.headers.get("x-middleware-rewrite")).toBe(
        "https://gameguild.gg/en-US/workspace/settings/security",
      );
    });

    it("redirects to the stored pt-BR preference even without a matching browser header", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/workspace", {
          headers: { cookie: "session=opaque; NEXT_LOCALE=pt-BR" },
        }),
      );

      expect(response.headers.get("location")).toBe("https://gameguild.gg/pt-BR/workspace");
    });

    it("ignores an unsupported stored preference and falls back to detection", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/feed", {
          headers: { cookie: "NEXT_LOCALE=de", "accept-language": "pt-BR" },
        }),
      );

      expect(response.headers.get("location")).toBe("https://gameguild.gg/pt-BR/feed");
    });

    it("keeps RSC navigation on the detected locale via a followed redirect", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/workspace?_rsc=pt", {
          headers: { rsc: "1", "accept-language": "pt-BR" },
        }),
      );

      expect(response.headers.get("location")).toBe("https://gameguild.gg/pt-BR/workspace?_rsc=pt");
      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    });

    it("keeps the legacy /social canonicalization ahead of locale detection", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/social?tab=playtests", {
          headers: { "accept-language": "pt-BR" },
        }),
      );

      expect(response.headers.get("location")).toBe("https://gameguild.gg/feed?tab=playtests");
    });

    it("persists an explicit default-locale URL as an English choice (issue #99 escape hatch)", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/en-US/projects?view=grid", {
          headers: { "accept-language": "pt-BR" },
        }),
      );

      expect(response.headers.get("location")).toBe("https://gameguild.gg/projects?view=grid");
      expect(response.headers.get("set-cookie")).toContain("NEXT_LOCALE=en-US");

      // The stored choice then wins over browser detection.
      const followUp = routeRequest(
        new NextRequest("https://gameguild.gg/projects?view=grid", {
          headers: { "accept-language": "pt-BR", cookie: "NEXT_LOCALE=en-US" },
        }),
      );
      expect(followUp.headers.get("location")).toBeNull();
      expect(followUp.headers.get("x-middleware-rewrite")).toBe(
        "https://gameguild.gg/en-US/projects?view=grid",
      );
    });

    it("pins the English choice when an explicit default-locale URL hits the legacy social redirect", () => {
      const response = routeRequest(new NextRequest("https://gameguild.gg/en-US/social?tab=playtests", {
        headers: { "accept-language": "pt-BR" },
      }));

      expect(response.headers.get("location")).toBe("https://gameguild.gg/feed?tab=playtests");
      expect(response.headers.get("set-cookie")).toContain("NEXT_LOCALE=en-US");
    });

    it("stays cookie-free on default-locale canonicalization without a detection conflict", () => {
      const response = routeRequest(
        new NextRequest("https://gameguild.gg/en-US/testing-lab/events/test?joinAs=developer", {
          headers: { cookie: "gameguild.session-token=opaque-session" },
        }),
      );

      expect(response.headers.get("location")).toBe(
        "https://gameguild.gg/testing-lab/events/test?joinAs=developer",
      );
      expect(response.headers.get("set-cookie")).toBeNull();
    });
  });

  describe("request origin preservation with URL normalization disabled", () => {
    beforeEach(() => {
      vi.stubEnv("__NEXT_NO_MIDDLEWARE_URL_NORMALIZE", "true");
    });

    afterEach(() => vi.unstubAllEnvs());

    it.each(["http://127.0.0.1:44025", "http://[::1]:44025"])(
      "keeps the browser and its host-only session cookie on %s during canonicalization",
      (origin) => {
        const request = new NextRequest(`${origin}/en-US/testing-lab/events/test?joinAs=developer`, {
          headers: { cookie: "gameguild.session-token=opaque-session" },
        });
        expect(request.nextUrl.hostname).toBe("localhost");
        expect(new URL(request.url).origin).toBe(origin);

        const response = routeRequest(request);
        expect(response.headers.get("location")).toBe(`${origin}/testing-lab/events/test?joinAs=developer`);
        expect(response.headers.get("set-cookie")).toBeNull();
        expect(request.headers.get("cookie")).toBe("gameguild.session-token=opaque-session");
      },
    );

    it.each(["http://127.0.0.1:44025", "http://[::1]:44025"])(
      "preserves %s for internal RSC rewrites",
      (origin) => {
        const path = "/en-US/testing-lab/events/test?_rsc=key";
        const response = routeRequest(new NextRequest(`${origin}${path}`, {
          headers: { rsc: "1", "next-router-prefetch": "1" },
        }));

        expect(response.headers.get("location")).toBeNull();
        expect(response.headers.get("x-middleware-rewrite")).toBe(`${origin}${path}`);
      },
    );

    it.each(["http://127.0.0.1:44025", "http://[::1]:44025"])(
      "preserves %s for unprefixed HTML rewrites",
      (origin) => {
        const response = routeRequest(new NextRequest(`${origin}/testing-lab/events/test?joinAs=developer`));

        expect(response.headers.get("location")).toBeNull();
        expect(response.headers.get("x-middleware-rewrite")).toBe(`${origin}/en-US/testing-lab/events/test?joinAs=developer`);
      },
    );

    it("uses the actual request origin rather than client-provided forwarding headers", () => {
      const response = routeRequest(new NextRequest("http://127.0.0.1:44025/en-US/projects?view=grid", {
        headers: { "x-forwarded-host": "attacker.example", "x-forwarded-proto": "https" },
      }));

      expect(response.headers.get("location")).toBe("http://127.0.0.1:44025/projects?view=grid");
    });
  });
});

describe("canonical host redirect (issue #103)", () => {
  it("permanently redirects the legacy web.gameguild.gg alias to the canonical host, preserving path and query", () => {
    const response = routeRequest(new NextRequest("https://web.gameguild.gg/learn/courses?track=ai"));

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("https://gameguild.gg/learn/courses?track=ai");
  });

  it("preserves non-default locale prefixes when redirecting the legacy alias", () => {
    const response = routeRequest(new NextRequest("https://web.gameguild.gg/pt-BR/workspace"));

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("https://gameguild.gg/pt-BR/workspace");
  });

  it("matches the legacy alias case-insensitively", () => {
    const response = routeRequest(new NextRequest("https://WEB.GameGuild.GG/projects"));

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("https://gameguild.gg/projects");
  });

  it("does not redirect the canonical host", () => {
    const response = routeRequest(new NextRequest("https://gameguild.gg/projects"));

    expect(response.headers.get("location")).toBeNull();
  });

  it("ignores spoofed x-forwarded-host values (same posture as the origin-trust test)", () => {
    const response = routeRequest(new NextRequest("https://gameguild.gg/projects", {
      headers: { "x-forwarded-host": "web.gameguild.gg" },
    }));

    expect(response.headers.get("location")).toBeNull();
  });

  it.each(["http://localhost:3000", "http://127.0.0.1:44025"])(
    "never redirects local development origins (%s)",
    (origin) => {
      const response = routeRequest(new NextRequest(`${origin}/workspace`));

      expect(response.headers.get("location")).toBeNull();
    },
  );
});
