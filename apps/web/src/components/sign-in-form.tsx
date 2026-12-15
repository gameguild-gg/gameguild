"use client";

import { type FormEvent, useState, useSyncExternalStore } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useAuth } from "@game-guild/client/react";
import { cn } from "@/lib/utils";
import { Button } from "@game-guild/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@game-guild/ui/components/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@game-guild/ui/components/field";
import { Input } from "@game-guild/ui/components/input";
import { Checkbox } from "@game-guild/ui/components/checkbox";
import { PasswordInput } from "@/components/ui/password-input";
import { TurnstileWidget } from "@/components/antibot/turnstile-widget";

const subscribeToHydration = () => () => undefined;
const accountLinkClassName =
  "rounded-sm py-2 text-sky-200 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200";

export function SignInForm({
  className,
  redirectTo = "/",
  passwordlessLabel,
  providers,
  guestEntry,
  ...props
}: React.ComponentProps<"div"> & {
  redirectTo?: string;
  /** Single passwordless entry (issue #1236): one link to the email-link flow,
   *  which itself offers the email-code alternative. */
  passwordlessLabel?: string;
  providers?: React.ReactNode;
  /** Capability-gated "Continue as guest" affordance (issue #213); rendered by the page. */
  guestEntry?: React.ReactNode;
}) {
  const router = useRouter();
  const { signIn, isLoading, error, clearError } = useAuth();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    clearError();
    setFieldErrors({});

    const form = e.currentTarget;
    const formData = new FormData(form);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const rememberMe = formData.get("rememberMe") === "on";

    if (!email) {
      setFieldErrors((prev) => ({ ...prev, email: "Email is required." }));
      return;
    }
    if (!password) {
      setFieldErrors((prev) => ({
        ...prev,
        password: "Password is required.",
      }));
      return;
    }

    try {
      await signIn("credentials", {
        email,
        password,
        rememberMe,
        redirectTo,
        turnstileToken,
      });
    } catch (err) {
      // Single-use token: reset on failure so the widget re-issues a fresh one.
      setTurnstileToken(null);
      // The MFA challenge lives on the dedicated /sign-in/2fa route; the
      // app-wide useAuth state (mfaChallenge) survives the navigation.
      // redirectTo rides along so the challenge returns to the caller's
      // original target (issue #864 callbackUrl flow).
      if (
        err instanceof Error &&
        "type" in err &&
        err.type === "MfaRequired"
      ) {
        form.reset();
        router.replace({ pathname: "/sign-in/2fa", query: { redirectTo } });
      }
      // #1298 J1: the password was accepted but the sign-in policy requires a
      // verified email. It is an interrupt, not a credential error: send the
      // visitor to verify the address, with no session until they do. The
      // original target rides along so they sign in again to it afterwards.
      if (
        err instanceof Error &&
        "type" in err &&
        err.type === "EmailVerificationRequired"
      ) {
        form.reset();
        const address =
          "email" in err && typeof err.email === "string" ? err.email : email;
        router.replace({
          pathname: "/verify",
          query: { email: address, signIn: "1", redirectTo },
        });
      }
      // error state is set by useAuth
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-white/10 bg-slate-900/85 text-white shadow-2xl shadow-sky-950/30 backdrop-blur [--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)]">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            <h1>Welcome back</h1>
          </CardTitle>
          <CardDescription className="text-slate-300">
            Sign in to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {providers && (
            <>
              <div className="mb-2 sm:mb-4">{providers}</div>
              <div className="flex w-full items-center gap-3 text-xs text-slate-400">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-center">or sign in with email</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>
            </>
          )}
          <form
            method="post"
            onSubmit={(event) => {
              void handleSubmit(event);
            }}
            noValidate
            data-auth-ready={isHydrated ? "true" : "false"}
          >
            <FieldGroup className="gap-5 sm:gap-6">
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  disabled={isLoading}
                  className="h-11 border-white/10 bg-white/5 text-base text-white placeholder:text-slate-400"
                  aria-invalid={!!fieldErrors.email}
                  onChange={() =>
                    fieldErrors.email &&
                    setFieldErrors((prev) => ({ ...prev, email: "" }))
                  }
                />
                {fieldErrors.email && (
                  <FieldError className="text-red-300">{fieldErrors.email}</FieldError>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <PasswordInput
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  disabled={isLoading}
                  className="h-11 border-white/10 bg-white/5 text-base text-white"
                  aria-invalid={!!fieldErrors.password}
                  onChange={() =>
                    fieldErrors.password &&
                    setFieldErrors((prev) => ({ ...prev, password: "" }))
                  }
                />
                {fieldErrors.password && (
                  <FieldError className="text-red-300">{fieldErrors.password}</FieldError>
                )}
                <div className="flex flex-wrap justify-end gap-x-4 text-sm">
                  <Link href="/forgot-password" className={accountLinkClassName}>
                    Forgot your password?
                  </Link>
                  <Link
                    href="/auth/mfa-recovery"
                    className={accountLinkClassName}
                    data-testid="sign-in-mfa-recovery-link"
                  >
                    Lost your second factor?
                  </Link>
                </div>
              </Field>
              <Field>
                <label
                  htmlFor="rememberMe"
                  className="flex cursor-pointer items-center gap-2 text-sm text-slate-300 select-none"
                >
                  {/* Remember-me defaults on: an explicit opt-out covers the
                      "private device" case; the common case stays signed in. */}
                  <Checkbox
                    id="rememberMe"
                    name="rememberMe"
                    defaultChecked
                    disabled={isLoading}
                    aria-label="Remember me on this device"
                  />
                  Remember me
                </label>
                <FieldDescription className="text-slate-400">
                  Keeps you signed in on this device for up to 30 days.
                </FieldDescription>
              </Field>
              {error &&
                !("type" in error &&
                  (error.type === "MfaRequired" ||
                    error.type === "EmailVerificationRequired")) && (
                  <FieldError className="text-red-300">{error.message}</FieldError>
                )}
              <Field>
                <TurnstileWidget onToken={setTurnstileToken} action="sign-in" id="sign-in-turnstile" responsive />
                <Button
                  type="submit"
                  size="lg"
                  className="h-11 bg-sky-300 text-slate-950 hover:bg-sky-200 focus-visible:border-sky-200 focus-visible:ring-sky-300/60"
                  disabled={isLoading || !isHydrated}
                >
                  {isLoading ? "Signing in..." : "Sign in"}
                </Button>
                <FieldDescription className="text-center text-slate-300">
                  Don&apos;t have an account?{" "}
                  <Link
                    href={
                      redirectTo
                        ? `/sign-up?redirectTo=${encodeURIComponent(redirectTo)}`
                        : "/sign-up"
                    }
                    className={accountLinkClassName}
                  >
                    Sign up
                  </Link>
                </FieldDescription>
                {passwordlessLabel ? (
                  <FieldDescription className="text-center text-slate-300">
                    <Link
                      href={`/magic-link?redirectTo=${encodeURIComponent(redirectTo)}`}
                      className={accountLinkClassName}
                    >
                      {passwordlessLabel}
                    </Link>
                  </FieldDescription>
                ) : null}
              </Field>
            </FieldGroup>
          </form>
          {guestEntry ? (
            <>
              <div className="mt-4 flex w-full items-center gap-3 text-xs text-slate-400">
                <div className="h-px flex-1 bg-white/10" />
                <span>or</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>
              <div className="mt-4">{guestEntry}</div>
            </>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
