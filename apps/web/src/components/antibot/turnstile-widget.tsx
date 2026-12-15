"use client";

import { useEffect, useRef } from "react";

export interface TurnstileWidgetProps {
  /** Receives the Turnstile token once solved, or null when the widget errors, expires, or is disabled. */
  onToken: (token: string | null) => void;
  /**
   * Distinguishes failures from the disabled path (finding c, hotfix PR
   * #1303): fires when the script fails to load, the challenge errors, or a
   * solved token expires — letting hosts reset their flow instead of
   * dead-locking on a token that will never arrive.
   */
  onError?: () => void;
  /** Optional Turnstile `action` (validated server-side against the expected value). */
  action?: string;
  /** Optional DOM id for the widget container (test/automation anchoring). */
  id?: string;
  /** Use Cloudflare's compact widget when the container is narrower than 300px. */
  responsive?: boolean;
  /** Adaptive appearance reveals the widget on roomy viewports and on demand on short phones. */
  appearance?: "always" | "interaction-only" | "adaptive";
  /** Text shown while adaptive appearance keeps verification off the page. */
  compactLabel?: string;
  theme?: "auto" | "dark" | "light";
  language?: string;
  accessibleLabel?: string;
  instruction?: string;
}

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: Record<string, unknown>,
  ) => string;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_ID = "cf-turnstile-script";
const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const COMPACT_VIEWPORT = "(max-width: 639px) and (max-height: 740px)";

/** Loads the Turnstile script once per document (explicit mode, no onload query param). */
function loadTurnstileScript(onAvailable?: (available: boolean) => void): void {
  const notify = (available: boolean) => {
    if (!onAvailable) return;
    onAvailable(available);
    onAvailable = undefined;
  };
  const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    if (window.turnstile) {
      notify(true);
      return;
    }
    if (existing.dataset.loadNotified) return;
    existing.dataset.loadNotified = "1";
  }
  const script = existing ?? document.createElement("script");
  script.id = SCRIPT_ID;
  script.src = SCRIPT_SRC;
  script.async = true;
  script.defer = true;
  script.addEventListener(
    "load",
    () => notify(Boolean(window.turnstile)),
    { once: true },
  );
  script.addEventListener("error", () => notify(false), { once: true });
  if (!existing) document.head.appendChild(script);
}

/**
 * Cloudflare Turnstile challenge widget for sign-in forms (issue #1082).
 *
 * First-party explicit-mode implementation.
 *
 * Behavior:
 * - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` unset/empty → renders nothing and reports
 *   `onToken(null)` exactly once, so forms keep working without the challenge
 *   (dev/e2e path; the API-side gate fails open while its secret is unset).
 * - Key set → renders the challenge; every terminal outcome (success, error,
 *   expire) is reported through `onToken`.
 */
export function TurnstileWidget({
  onToken,
  onError,
  action,
  id,
  responsive = false,
  appearance = "always",
  compactLabel,
  theme = "auto",
  language,
  accessibleLabel = "Bot verification challenge",
  instruction = "Complete the bot verification challenge to continue.",
}: TurnstileWidgetProps) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const notifiedDisabled = useRef(false);
  const onTokenRef = useRef(onToken);
  const onErrorRef = useRef(onError);
  // Render-phase ref writes are forbidden by react-hooks/refs.
  useEffect(() => {
    onTokenRef.current = onToken;
    onErrorRef.current = onError;
  });
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!siteKey && !notifiedDisabled.current) {
      notifiedDisabled.current = true;
      onTokenRef.current?.(null);
    }
  }, [siteKey]);

  useEffect(() => {
    if (!siteKey) return;
    loadTurnstileScript();

    let widgetId: string | undefined;
    let widgetSize: "flexible" | "compact" | undefined;
    let widgetAppearance: "always" | "interaction-only" | undefined;
    let renderVersion = 0;
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;
    const compactViewport = appearance === "adaptive" ? window.matchMedia?.(COMPACT_VIEWPORT) : undefined;

    let poll: number | undefined;
    let timeout: number | undefined;
    const clearTimers = () => {
      if (poll !== undefined) window.clearInterval(poll);
      if (timeout !== undefined) window.clearTimeout(timeout);
    };

    const render = () => {
      const turnstile = window.turnstile;
      if (cancelled || !turnstile) return;

      let size: typeof widgetSize;
      if (responsive) size = container.clientWidth < 300 ? "compact" : "flexible";
      let visible: typeof widgetAppearance;
      if (appearance === "adaptive") {
        visible = compactViewport?.matches ? "interaction-only" : "always";
      } else {
        visible = appearance;
      }
      if (widgetId && size === widgetSize && visible === widgetAppearance) return;

      const version = ++renderVersion;
      const isCurrent = () => !cancelled && version === renderVersion;
      const reportError = () => {
        if (!isCurrent()) return;
        onTokenRef.current?.(null);
        onErrorRef.current?.();
      };

      if (widgetId) {
        onTokenRef.current?.(null);
        turnstile.remove(widgetId);
      }
      widgetSize = size;
      widgetAppearance = visible;
      widgetId = turnstile.render(container, {
        sitekey: siteKey,
        ...(language ? { language } : {}),
        ...(action ? { action } : {}),
        ...(size ? { size } : {}),
        appearance: visible,
        callback: (token: string) => {
          if (isCurrent()) onTokenRef.current?.(token);
        },
        "error-callback": reportError,
        "expired-callback": reportError,
        theme,
      });
    };

    const observer = responsive && typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          if (widgetId) render();
        })
      : undefined;
    observer?.observe(container);
    const updateAppearance = () => {
      if (widgetId) render();
    };
    compactViewport?.addEventListener("change", updateAppearance);

    if (window.turnstile) {
      render();
    } else {
      loadTurnstileScript((available) => {
        if (cancelled) return;
        clearTimers();
        if (available) {
          render();
        } else {
          onTokenRef.current?.(null);
          onErrorRef.current?.();
        }
      });
      poll = window.setInterval(() => {
        if (window.turnstile) {
          clearTimers();
          render();
        }
      }, 100);
      timeout = window.setTimeout(() => {
        clearTimers();
        onTokenRef.current?.(null);
        onErrorRef.current?.();
      }, 15_000);
    }

    return () => {
      cancelled = true;
      clearTimers();
      observer?.disconnect();
      compactViewport?.removeEventListener("change", updateAppearance);
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [siteKey, action, responsive, appearance, theme, language]);

  if (!siteKey) {
    return null;
  }

  return (
    <div id={id} role="group" aria-label={accessibleLabel}>
      {appearance === "always" && (
        <span className="sr-only">{instruction}</span>
      )}
      {appearance === "adaptive" && compactLabel && (
        <span className="hidden text-center text-xs leading-4 text-slate-400 [@media(max-width:639px)_and_(max-height:740px)]:block">
          {compactLabel}
        </span>
      )}
      <div
        ref={containerRef}
        id={`${id ?? "turnstile"}-container`}
        className={responsive ? "flex w-full justify-center" : undefined}
      />
    </div>
  );
}
