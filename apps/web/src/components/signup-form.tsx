"use client"

import { type FormEvent, useEffect, useState } from "react"
import { Link } from "@/i18n/navigation"
import { useLocale } from "next-intl"
import { useAuth } from "@game-guild/client/react"
import { trackHomeSignup } from "@/lib/analytics/home-journey"
import { trackVerifiedConversion } from "@/lib/analytics/track-conversion"
import { cn } from "@/lib/utils"
import {
  clearGuestSession,
  loadGuestSession,
} from "@/lib/auth/guest-session"
import { emailVerificationPath } from "@/lib/auth/email-verification"
import { Button } from "@game-guild/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@game-guild/ui/components/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@game-guild/ui/components/field"
import { Input } from "@game-guild/ui/components/input"
import { PasswordInput } from "@/components/ui/password-input"
import { TurnstileWidget } from "@/components/antibot/turnstile-widget"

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
  const locale = useLocale()
  const pt = locale === "pt-BR"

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
    clearError()
    setFieldErrors({})

    const formData = new FormData(e.currentTarget)
    const name = (formData.get("name") as string).trim()
    const email = (formData.get("email") as string).trim()
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirm-password") as string

    const errors: Record<string, string> = {}

    if (!name) errors.name = (pt ? "Informe seu nome completo." : "Full name is required.")
    if (!email) errors.email = (pt ? "Informe seu e-mail." : "Email is required.")
    if (!password) errors.password = (pt ? "Informe sua senha." : "Password is required.")
    else if (password.length < 8)
      errors.password = (pt ? "A senha deve ter pelo menos 8 caracteres." : "Password must be at least 8 characters.")
    if (!confirmPassword)
      errors["confirm-password"] = (pt ? "Confirme sua senha." : "Please confirm your password.")
    else if (password && password !== confirmPassword)
      errors["confirm-password"] = (pt ? "As senhas não coincidem." : "Passwords do not match.")

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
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
      // error state is set by useAuth
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-white/10 bg-slate-900/85 text-white shadow-2xl shadow-sky-950/30 backdrop-blur">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            <h1>{pt ? "Crie sua conta no GameGuild" : "Create your GameGuild account"}</h1>
          </CardTitle>
          <CardDescription className="text-slate-300">
            {pt ? "Participe da comunidade para compartilhar seu trabalho e testar jogos." : "Join the community to share your work and take part in playtests."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {providers && (
            <>
              <div className="mb-6">{providers}</div>
              <div className="flex w-full items-center gap-3 text-xs text-slate-400">
                <div className="h-px flex-1 bg-white/10" />
                <span>{pt ? "ou use seu e-mail" : "or sign up with email"}</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>
            </>
          )}
          <form onSubmit={(event) => void handleSubmit(event)} noValidate>
            <FieldGroup>
              {guestUpgradeNotice ? (
                <p
                  data-testid="guest-upgrade-notice"
                  className="rounded-md border border-sky-400/25 bg-sky-400/10 px-3 py-2 text-sm text-sky-100"
                >
                  {guestUpgradeNotice}
                </p>
              ) : null}
              <Field>
                <FieldLabel htmlFor="name">{pt ? "Nome completo" : "Full Name"}</FieldLabel>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder={pt ? "Ana Silva" : "John Doe"}
                  autoComplete="name"
                  required
                  disabled={isLoading}
                  className="border-white/10 bg-white/5 text-white placeholder:text-slate-500"
                  aria-invalid={!!fieldErrors.name}
                  onChange={() => clearFieldError("name")}
                />
                {fieldErrors.name && (
                  <FieldError>{fieldErrors.name}</FieldError>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="email">{pt ? "E-mail" : "Email"}</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={pt ? "nome@example.com" : "name@example.com"}
                  autoComplete="email"
                  required
                  disabled={isLoading}
                  className="border-white/10 bg-white/5 text-white placeholder:text-slate-500"
                  aria-invalid={!!fieldErrors.email}
                  onChange={() => clearFieldError("email")}
                />
                {fieldErrors.email && (
                  <FieldError>{fieldErrors.email}</FieldError>
                )}
              </Field>
              <Field>
                <Field className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="password">{pt ? "Senha" : "Password"}</FieldLabel>
                    <PasswordInput
                      id="password"
                      name="password"
                      autoComplete="new-password"
                      required
                      disabled={isLoading}
                      className="border-white/10 bg-white/5 text-white"
                      aria-invalid={!!fieldErrors.password}
                      onChange={() => clearFieldError("password")}
                    />
                    {fieldErrors.password && (
                      <FieldError>{fieldErrors.password}</FieldError>
                    )}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="confirm-password">
                      {pt ? "Confirmar senha" : "Confirm Password"}
                    </FieldLabel>
                    <PasswordInput
                      id="confirm-password"
                      name="confirm-password"
                      autoComplete="new-password"
                      required
                      disabled={isLoading}
                      className="border-white/10 bg-white/5 text-white"
                      aria-invalid={!!fieldErrors["confirm-password"]}
                      onChange={() => clearFieldError("confirm-password")}
                    />
                    {fieldErrors["confirm-password"] && (
                      <FieldError>{fieldErrors["confirm-password"]}</FieldError>
                    )}
                  </Field>
                </Field>
                <FieldDescription className="text-slate-400">
                  {pt ? "Use pelo menos 8 caracteres." : "Must be at least 8 characters long."}
                </FieldDescription>
              </Field>
              {error && <FieldError>{error.message}</FieldError>}
              <Field>
                <TurnstileWidget onToken={setTurnstileToken} action="sign-up" id="sign-up-turnstile" />
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (pt ? "Criando conta…" : "Creating account...") : (pt ? "Criar conta" : "Create Account")}
                </Button>
                <FieldDescription className="text-center text-slate-300">
                  {pt ? "Já tem uma conta?" : "Already have an account?"}{" "}
                  <Link
                    href={redirectTo ? `/sign-in?redirectTo=${encodeURIComponent(redirectTo)}` : "/sign-in"}
                    locale={locale}
                    className="text-sky-200 underline-offset-4 hover:underline"
                  >
                    {pt ? "Entrar" : "Sign in"}
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
