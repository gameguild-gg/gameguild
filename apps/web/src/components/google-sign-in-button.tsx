"use client"

import { useEffect, useRef, useState } from "react"
import { useAuth } from "@game-guild/client/react"
import {
  useGoogleIdentityService,
  type GisRenderButtonOptions,
} from "./use-google-identity-service"

const GIS_MAX_WIDTH = 400
const GIS_BUTTON_TIMEOUT_MS = 4_000
const GIS_FRAME_SELECTOR = "iframe[src]:not([src='']):not([src='about:blank']):not([hidden]):not([aria-hidden='true'])"
const GIS_CONTROL_SELECTOR = [
  "button:not([disabled]):not([aria-disabled='true']):not([aria-hidden='true']):not([hidden])",
  "[role='button'][tabindex]:not([tabindex='-1']):not([aria-disabled='true']):not([aria-hidden='true']):not([hidden])",
].join(", ")

const DEFAULT_BUTTON_OPTIONS: GisRenderButtonOptions = {
  type: "standard",
  theme: "outline",
  size: "large",
  text: "signin_with",
  shape: "pill",
}

export interface GoogleSignInButtonProps {
  className?: string
  /** Override the default GIS button rendering options. */
  options?: GisRenderButtonOptions
  /** URL to redirect to after successful sign-in (e.g. "/dashboard"). */
  redirectTo?: string
  onCredential?: (credential: string) => void
  onAvailabilityChange?: (available: boolean) => void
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
  onCredential,
  onAvailabilityChange,
}: GoogleSignInButtonProps) {
  const { signIn } = useAuth()
  const containerRef = useRef<HTMLDivElement>(null)
  const [renderStatus, setRenderStatus] = useState<"loading" | "ready" | "error">("loading")
  const isIcon = options?.type === "icon"
  const { status, renderButton } = useGoogleIdentityService({
    locale: options?.locale,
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

  const ready = status === "ready" && renderStatus === "ready"

  useEffect(() => {
    onAvailabilityChange?.(ready)
  }, [onAvailabilityChange, ready])

  useEffect(() => {
    const container = containerRef.current
    if (status !== "ready" || !container) return

    const buttonOptions = { ...DEFAULT_BUTTON_OPTIONS, ...options }
    const preferredWidth = Math.min(buttonOptions.width ?? GIS_MAX_WIDTH, GIS_MAX_WIDTH)
    const sizingContainer = container.parentElement ?? container
    let renderedWidth: number | undefined
    let renderTimeout: number | undefined
    let resizeObserver: ResizeObserver | undefined
    const loadedFrames = new WeakMap<HTMLIFrameElement, string>()

    const clearRenderTimeout = () => {
      window.clearTimeout(renderTimeout)
      renderTimeout = undefined
    }
    const hideUnavailableButton = () => {
      clearRenderTimeout()
      controlObserver.disconnect()
      container.removeEventListener("load", recordFrameLoad, true)
      resizeObserver?.disconnect()
      setRenderStatus("error")
    }
    const updateRenderStatus = () => {
      const hasLoadedFrame = Array.from(container.querySelectorAll<HTMLIFrameElement>(GIS_FRAME_SELECTOR))
        .some((frame) => loadedFrames.get(frame) === frame.src)
      if (container.querySelector(GIS_CONTROL_SELECTOR) || hasLoadedFrame) {
        clearRenderTimeout()
        setRenderStatus("ready")
      } else {
        setRenderStatus("loading")
        renderTimeout ??= window.setTimeout(hideUnavailableButton, GIS_BUTTON_TIMEOUT_MS)
      }
    }
    const recordFrameLoad = ({ target }: Event) => {
      if (target instanceof HTMLIFrameElement && target.matches(GIS_FRAME_SELECTOR)) {
        loadedFrames.set(target, target.src)
        updateRenderStatus()
      }
    }
    const controlObserver = new MutationObserver(updateRenderStatus)
    container.addEventListener("load", recordFrameLoad, true)
    controlObserver.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "role", "tabindex", "disabled", "aria-disabled", "aria-hidden", "hidden"],
    })

    const renderControl = (renderOptions: GisRenderButtonOptions) => {
      clearRenderTimeout()
      container.replaceChildren()
      // The SDK may attach its native control asynchronously.
      renderTimeout = window.setTimeout(hideUnavailableButton, GIS_BUTTON_TIMEOUT_MS)
      try {
        renderButton(container, renderOptions)
      } catch {
        clearRenderTimeout()
        controlObserver.disconnect()
        container.removeEventListener("load", recordFrameLoad, true)
        renderTimeout = window.setTimeout(hideUnavailableButton, 0)
      }
    }

    const renderToFit = () => {
      const width = Math.min(sizingContainer.clientWidth || preferredWidth, preferredWidth)
      if (width === renderedWidth) return
      renderedWidth = width
      renderControl({ ...buttonOptions, width })
    }

    if (isIcon) {
      renderControl(buttonOptions)
    } else {
      renderToFit()
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(renderToFit)
        resizeObserver.observe(sizingContainer)
      }
    }

    return () => {
      clearRenderTimeout()
      controlObserver.disconnect()
      container.removeEventListener("load", recordFrameLoad, true)
      resizeObserver?.disconnect()
    }
  }, [isIcon, status, renderButton, options])

  if (status === "error" || renderStatus === "error") {
    return null
  }

  return (
    <div
      ref={containerRef}
      data-testid="google-sign-in-button"
      data-sign-in-provider={ready || undefined}
      inert={!ready}
      className={className}
      style={{
        minHeight: 40,
        minWidth: 0,
        width: isIcon ? undefined : "100%",
        display: "flex",
        justifyContent: "center",
        position: ready ? undefined : "absolute",
        visibility: ready ? undefined : "hidden",
      }}
    />
  )
}
