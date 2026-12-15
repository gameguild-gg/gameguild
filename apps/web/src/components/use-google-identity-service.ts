"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/**
 * Minimal ambient types for the Google Identity Services surface used here.
 * Avoids pulling in @types/google.accounts as a new dependency.
 */
export interface GisCredentialResponse {
  credential: string
  select_by?: string
}

export interface GisIdConfiguration {
  client_id: string
  callback: (response: GisCredentialResponse) => void
  auto_select?: boolean
  cancel_on_tap_outside?: boolean
}

export type GisButtonType = "standard" | "icon"
export type GisButtonTheme = "outline" | "filled_blue" | "filled_black"
export type GisButtonSize = "large" | "medium" | "small"
export type GisButtonShape = "rectangular" | "pill" | "circle" | "square"
export type GisButtonText =
  | "signin_with"
  | "signup_with"
  | "continue_with"
  | "signin"

export interface GisRenderButtonOptions {
  type?: GisButtonType
  theme?: GisButtonTheme
  size?: GisButtonSize
  text?: GisButtonText
  shape?: GisButtonShape
  width?: number
  locale?: string
}

export interface GisId {
  initialize: (config: GisIdConfiguration) => void
  renderButton: (parent: HTMLElement, options: GisRenderButtonOptions) => void
  prompt: () => void
  disableAutoSelect: () => void
  cancel: () => void
}

/**
 * Typed accessor for the GIS surface. Avoids redeclaring Window.google
 * globally (an existing module already declares it as `any`).
 */
function getGisId(): GisId | undefined {
  return (window as unknown as { google?: { accounts?: { id?: GisId } } })
    .google?.accounts?.id
}

/* ------------------------------------------------------------------ */
/*  Module-level singletons (one script, one initialize per page)     */
/* ------------------------------------------------------------------ */

const GIS_SCRIPT_SRC = "https://accounts.google.com/gsi/client"
const GIS_SCRIPT_TIMEOUT_MS = 8_000

// ponytail: module-level cache — GIS script must load once and initialize
// must run once per page even when multiple consumers mount. The One Tap
// component (T6) reuses this surface without re-initializing.
let scriptPromise: Promise<void> | null = null
let initialized = false
let activeCredentialHandler: ((credential: string) => void) | undefined

function loadGisScript(locale?: string): Promise<void> {
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise<void>((resolve, reject) => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      reject(new Error("Google Identity Services requires a browser environment"))
      return
    }
    // Already present (e.g. test pre-seed, or another tab instance).
    if (getGisId()) {
      resolve()
      return
    }
    const script = document.createElement("script")
    script.src = locale ? `${GIS_SCRIPT_SRC}?hl=${encodeURIComponent(locale)}` : GIS_SCRIPT_SRC
    script.async = true
    script.defer = true
    const fail = () => {
      window.clearTimeout(timeout)
      script.onload = null
      script.onerror = null
      script.remove()
      reject(new Error("Failed to load Google Identity Services script"))
    }
    const timeout = window.setTimeout(fail, GIS_SCRIPT_TIMEOUT_MS)
    script.onload = () => {
      if (!getGisId()) {
        fail()
        return
      }
      window.clearTimeout(timeout)
      script.onload = null
      script.onerror = null
      resolve()
    }
    script.onerror = fail
    document.head.appendChild(script)
  }).catch((error: unknown) => {
    scriptPromise = null
    throw error
  })
  return scriptPromise
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */

export type GisStatus = "loading" | "ready" | "error"

export interface UseGoogleIdentityServiceOptions {
  locale?: string
  /**
   * Invoked with the (untrusted) Google ID token. Callers route it to the
   * backend verifier via signIn("google", { idToken }). NEVER decode it
   * client-side.
   */
  onCredential: (credential: string) => void
}

export interface GoogleIdentityService {
  status: GisStatus
  /**
   * Renders Google's branded Sign-In button into `parent`. No-op until
   * status === "ready".
   */
  renderButton: (parent: HTMLElement, options: GisRenderButtonOptions) => void
  /**
   * Triggers the One Tap prompt. Reused by T6 (<GoogleOneTap/>).
   */
  prompt: () => void
}

/**
 * Test-only seam: resets the module-level singleton guards so each test
 * gets a clean initialize. NOT for production use.
 */
export function __resetGisForTest(): void {
  scriptPromise = null
  initialized = false
  activeCredentialHandler = undefined
}

export function useGoogleIdentityService({
  onCredential,
  locale,
}: UseGoogleIdentityServiceOptions): GoogleIdentityService {
  const [status, setStatus] = useState<GisStatus>("loading")
  // Keep the route's current handler even when GIS outlives the component.
  const callbackRef = useRef(onCredential)
  useEffect(() => {
    callbackRef.current = onCredential
  }, [onCredential])
  const dispatchCredential = useCallback((credential: string) => {
    callbackRef.current(credential)
  }, [])

  useEffect(() => {
    let alive = true
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    if (!clientId) {
      setStatus("error")
      return
    }

    loadGisScript(locale)
      .then(() => {
        if (!alive) return
        const id = getGisId()
        if (!id) {
          setStatus("error")
          return
        }
        if (!initialized) {
          id.initialize({
            client_id: clientId,
            callback: ({ credential }) => {
              if (credential) activeCredentialHandler?.(credential)
            },
            // ponytail: no auto_select — it silently re-signs-in the previous
            // Google account on /sign-in and hijacks manual credential logins
            // (bug: admin login landing as old account -> dashboard 403).
            // One Tap prompt + button still work via explicit click.
            auto_select: false,
            cancel_on_tap_outside: false,
          })
          initialized = true
        }
        activeCredentialHandler = dispatchCredential
        setStatus("ready")
      })
      .catch(() => {
        if (alive) setStatus("error")
      })

    return () => {
      alive = false
      if (activeCredentialHandler === dispatchCredential) activeCredentialHandler = undefined
    }
  }, [dispatchCredential, locale])

  const renderButton = useCallback(
    (parent: HTMLElement, options: GisRenderButtonOptions) => {
      activeCredentialHandler = dispatchCredential
      getGisId()?.renderButton(parent, options)
    },
    [dispatchCredential],
  )

  const prompt = useCallback(() => {
    activeCredentialHandler = dispatchCredential
    try {
      getGisId()?.prompt()
    } catch {
      // A blocked One Tap prompt must leave the explicit Google button usable.
    }
  }, [dispatchCredential])

  return { status, renderButton, prompt }
}
