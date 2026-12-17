"use client"

import { type FormEvent, useEffect, useState } from "react"
import { Link } from "@/i18n/navigation"
import { useLocale, useTranslations } from "next-intl"
import { useAuth } from "@game-guild/client/react"
import { trackHomeSignup } from "@/lib/analytics/home-journey"
import { trackVerifiedConversion } from "@/lib/analytics/track-conversion"
import {
  clearGuestSession,
  loadGuestSession,
} from "@/lib/auth/guest-session"
import { emailVerificationPath } from "@/lib/auth/email-verification"
import { Button } from "@game-guild/ui/components/button"
import { AccountCard, accountLinkClassName } from "@/components/auth/account-card"
import { accountSubmitClassName } from "@/components/auth/sign-in-control-styles"
import { AccountVerification } from "@/components/auth/account-verification"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@game-guild/ui/components/field"
import { Input } from "@game-guild/ui/components/input"
import { PasswordInput } from "@/components/ui/password-input"

function onRegistered(authoritativeId: string) {
  trackHomeSignup("membership", () =>
    trackVerifiedConversion({ milestone: "registration", status: "completed", authoritativeId }).delivered,
  )
}

export function SignupForm({
  className,
  redirectTo = "/",
  providers,
  guestSessionId,
  guestUpgradeNotice,
  ...props
}: React.ComponentProps<"div"> & {
  redirectTo?: string
  providers?: React.ReactNode
  /**
   * Guest upgrade entry (issue #213): when set, the sign-up presents the
   * matching guest bearer from the browser's guest slot so the backend
   * upgrade flow links the new account to the guest session.
   */
  guestSessionId?: string
  guestUpgradeNotice?: string
}) {
  const { signUp, isLoading, error, clearError } = useAuth({ onRegistered })
  useEffect(() => trackHomeSignup("signup_start"), [])
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const pt = useLocale() === "pt-BR"
  const t = useTranslations("accountForm")
  const fields = useTranslations("signIn.passwordForm")
  const example = useTranslations("emailCode.request")
  const failure = error && (
    /already (registered|exists)|already in use/i.test(error.message) ? t("signUp.duplicate")
    : /rate limit|too many/i.test(error.message) ? t("limited")
    : /bot check|captcha/i.test(error.message) ? t("verificationFailed")
    : t("signUp.failed")
  )

  function clearFieldError(field: string) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (isLoading) return
    clearError()
    setFieldErrors({})

    const formData = new FormData(e.currentTarget)
    const name = (formData.get("name") as string).trim()
    const email = (formData.get("email") as string).trim()
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirm-password") as string

    const errors: Record<string, string> = {}

    if (!name) errors.name = t("signUp.nameRequired")
    if (!email) errors.email = fields("requireEmail")
    else if (e.currentTarget.querySelector<HTMLInputElement>("#email")?.validity.typeMismatch)
      errors.email = fields("invalidEmail")
    if (!password) errors.password = fields("requirePassword")
    else if (password.length < 8) errors.password = t("signUp.shortPassword")
    if (!confirmPassword) errors["confirm-password"] = t("signUp.confirmRequired")
    else if (password && password !== confirmPassword)
      errors["confirm-password"] = t("signUp.mismatch")

    const firstError = Object.keys(errors)[0]
    if (firstError) {
      setFieldErrors(errors)
      e.currentTarget.querySelector<HTMLInputElement>("#" + firstError)?.focus()
      return
    }

    // Guest upgrade (issue #213): the guest banner's CTA arrives with the
    // guest-session id; only the matching stored guest session's bearer is
    // presented (a stale or absent session never blocks registration).
    const guestSession = guestSessionId ? loadGuestSession() : null
    const guestAccessToken =
      guestSession && guestSession.guestSessionId === guestSessionId
        ? guestSession.accessToken
        : undefined

    try {
      // #1298 J1: sign-up already dispatches the verification email. The new
      // account lands on the verification page instead of the authenticated
      // home, carrying the address the email went to and where the visitor
      // was heading; nothing is required — the page can be skipped.
      await signUp({
        username: email.split("@")[0],
        email,
        password,
        firstName: name.split(" ")[0],
        lastName: name.split(" ").slice(1).join(" ") || undefined,
        redirectTo: (pt ? "/pt-BR" : "") + emailVerificationPath(email, redirectTo),
        turnstileToken,
        ...(guestAccessToken ? { guestAccessToken } : {}),
      } as Parameters<typeof signUp>[0])

      // The upgrade verdict is the backend's (UpgradedFromGuestSessionId on
      // the sign-up response); once an authenticated session exists the guest
      // slot has served its purpose and is cleared either way.
      if (guestSessionId) clearGuestSession()
    } catch {
      // Single-use token: reset on failure so the widget re-issues a fresh one.
      setTurnstileToken(null)
      setAttempt((value) => value + 1)
    }
  }

  return (
    <AccountCard
      screen="sign-up"
      heading={t("signUp.title")}
      className={className}
      footer={
        <>
          {t("signUp.existing")}{" "}
          <Link
            href={redirectTo ? `/sign-in?redirectTo=${encodeURIComponent(redirectTo)}` : "/sign-in"}
            className={accountLinkClassName}
          >
            {t("signIn")}
          </Link>
        </>
      }
      {...props}
    >
      {providers && <div className="relative has-[[data-sign-in-provider]]:mb-4">{providers}</div>}
      <form method="post" onSubmit={(event) => void handleSubmit(event)} noValidate aria-busy={isLoading}>
        <FieldGroup className="gap-3 sm:gap-4 [@media(max-width:639px)_and_(max-height:640px)]:gap-2">
          {guestUpgradeNotice && (
            <p data-testid="guest-upgrade-notice" className="rounded-md border border-guild-accent/25 bg-guild-accent/10 px-3 py-2 text-sm text-guild-hover">
              {guestUpgradeNotice}
            </p>
          )}
          <Field className="gap-1 sm:gap-2">
            <FieldLabel htmlFor="name">{t("signUp.name")}</FieldLabel>
            <Input
              id="name"
              name="name"
              placeholder={t("signUp.namePlaceholder")}
              autoComplete="name"
              enterKeyHint="next"
              required
              disabled={isLoading}
              className="px-4"
              aria-invalid={!!fieldErrors.name}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
              onChange={() => clearFieldError("name")}
            />
            {fieldErrors.name && <FieldError id="name-error" className="text-red-300">{fieldErrors.name}</FieldError>}
          </Field>
          <Field className="gap-1 sm:gap-2">
            <FieldLabel htmlFor="email">{fields("email")}</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={example("emailPlaceholder")}
              autoComplete="email"
              enterKeyHint="next"
              required
              disabled={isLoading}
              className="px-4"
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              onChange={() => clearFieldError("email")}
            />
            {fieldErrors.email && <FieldError id="email-error" className="text-red-300">{fieldErrors.email}</FieldError>}
          </Field>
          <Field className="gap-1 sm:gap-2">
            <FieldLabel htmlFor="password">{fields("password")}</FieldLabel>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              enterKeyHint="next"
              showPasswordLabel={fields("showPassword")}
              hidePasswordLabel={fields("hidePassword")}
              required
              disabled={isLoading}
              className="pl-4"
              aria-invalid={!!fieldErrors.password}
              aria-describedby="password-help"
              onChange={() => clearFieldError("password")}
            />
            {fieldErrors.password ? (
              <FieldError id="password-help" className="text-red-300">{fieldErrors.password}</FieldError>
            ) : (
              <FieldDescription id="password-help" className="text-xs text-zinc-400">{t("signUp.passwordHint")}</FieldDescription>
            )}
          </Field>
          <Field className="gap-1 sm:gap-2">
            <FieldLabel htmlFor="confirm-password">{t("signUp.confirm")}</FieldLabel>
            <PasswordInput
              id="confirm-password"
              name="confirm-password"
              autoComplete="new-password"
              enterKeyHint="go"
              showPasswordLabel={t("signUp.showConfirm")}
              hidePasswordLabel={t("signUp.hideConfirm")}
              required
              disabled={isLoading}
              className="pl-4"
              aria-invalid={!!fieldErrors["confirm-password"]}
              aria-describedby={fieldErrors["confirm-password"] ? "confirm-error" : undefined}
              onChange={() => clearFieldError("confirm-password")}
            />
            {fieldErrors["confirm-password"] && (
              <FieldError id="confirm-error" className="text-red-300">{fieldErrors["confirm-password"]}</FieldError>
            )}
          </Field>
          <Field className="gap-2">
            <AccountVerification key={attempt} onToken={setTurnstileToken} action="sign-up" />
            {failure && <FieldError className="text-red-300">{failure}</FieldError>}
            <Button type="submit" className={accountSubmitClassName} disabled={isLoading}>
              {isLoading ? t("signUp.pending") : t("signUp.submit")}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </AccountCard>
  )
}
