"use client"

import { useEffect, useRef } from "react"
import { useAuth } from "@game-guild/client/react"
import { useGoogleIdentityService } from "./use-google-identity-service"

export interface GoogleOneTapProps {
  /**
   * Suppress the One Tap prompt when the user is already authenticated.
   */
  authenticated?: boolean
  enabled?: boolean
  /** URL to redirect to after successful sign-in (e.g. "/dashboard"). */
  redirectTo?: string
  locale?: string
  onCredential?: (credential: string) => void
}

/**
 * Triggers Google's One Tap prompt. The GIS credential callback routes
 * the (untrusted) Google ID token to signIn("google", { idToken }), which
 * exchanges it server-side via GoogleProvider.
 *
 * The underlying GIS hook (useGoogleIdentityService) is idempotent: the
 * GIS script and google.accounts.id.initialize run once per page even if
 * multiple consumers (e.g. <GoogleSignInButton/>) reuse the hook.
 */
export function GoogleOneTap({
  authenticated = false,
  enabled = true,
  redirectTo,
  locale,
  onCredential,
}: GoogleOneTapProps) {
  const { signIn } = useAuth()
  const prompted = useRef(false)
  const { status, prompt } = useGoogleIdentityService({
    locale,
    onCredential: (credential) => {
      if (onCredential) {
        onCredential(credential)
        return
      }
      // credential is an untrusted ID token — backend verifies it.
      // .catch() swallows the re-thrown error (error state is already set by useAuth)
      signIn("google", { idToken: credential, redirectTo }).catch((e) => {console.warn(e)})
    },
  })

  useEffect(() => {
    if (status === "ready" && enabled && !authenticated && !prompted.current) {
      prompted.current = true
      prompt()
    }
  }, [status, prompt, enabled, authenticated])

  // ponytail: One Tap renders into GIS's own iframe; no DOM output here.
  return null
}
