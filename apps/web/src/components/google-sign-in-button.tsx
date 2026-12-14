"use client"

import { useEffect, useRef } from "react"
import { useAuth } from "@game-guild/client/react"
import {
  useGoogleIdentityService,
  type GisRenderButtonOptions,
} from "./use-google-identity-service"

const GIS_MAX_WIDTH = 400

const DEFAULT_BUTTON_OPTIONS: GisRenderButtonOptions = {
  type: "standard",
  theme: "outline",
  size: "large",
  text: "signin_with",
  shape: "rectangular",
}

export interface GoogleSignInButtonProps {
  className?: string
  /** Override the default GIS button rendering options. */
  options?: GisRenderButtonOptions
  /** URL to redirect to after successful sign-in (e.g. "/dashboard"). */
  redirectTo?: string
}

/**
 * Renders Google's branded Sign-In button. The GIS credential callback
 * routes the (untrusted) Google ID token to signIn("google", { idToken }),
 * which exchanges it server-side via GoogleProvider (T2/T3).
 *
 * The underlying GIS hook (useGoogleIdentityService) is idempotent: the
 * GIS script and google.accounts.id.initialize run once per page even if
 * multiple consumers (e.g. <GoogleOneTap/> in T6) reuse the hook.
 */
export function GoogleSignInButton({
  className,
  options,
  redirectTo,
}: GoogleSignInButtonProps) {
  const { signIn } = useAuth()
  const containerRef = useRef<HTMLDivElement>(null)
  const { status, renderButton } = useGoogleIdentityService({
    onCredential: (credential) => {
      // credential is an untrusted ID token — backend verifies it.
      // .catch() swallows the re-thrown error (error state is already set by useAuth)
      signIn("google", { idToken: credential, redirectTo }).catch((e) => {console.warn(e)})
    },
  })

  useEffect(() => {
    const container = containerRef.current
    if (status !== "ready" || !container) return

    const preferredWidth = Math.min(options?.width ?? GIS_MAX_WIDTH, GIS_MAX_WIDTH)
    let renderedWidth: number | undefined
    const renderToFit = () => {
      const width = Math.min(container.clientWidth || preferredWidth, preferredWidth)
      if (width === renderedWidth) return
      renderedWidth = width
      container.replaceChildren()
      renderButton(container, { ...DEFAULT_BUTTON_OPTIONS, ...options, width })
    }

    renderToFit()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(renderToFit)
    observer.observe(container)
    return () => observer.disconnect()
  }, [status, renderButton, options])

  if (status === "error") {
    // A missing/unloaded Google provider renders nothing — the other
    // sign-in methods (Discord, email) carry the card.
    return null
  }

  return (
    <div
      ref={containerRef}
      data-testid="google-sign-in-button"
      className={className}
      // Reserve space while GIS hydrates and keep the iframe centered.
      style={{ minHeight: 40, minWidth: 0, width: "100%", display: "flex", justifyContent: "center" }}
    />
  )
}
