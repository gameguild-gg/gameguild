"use client";

import { type FormEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useAuth } from "@game-guild/client/react";
import { cn } from "@/lib/utils";
import { Button } from "@game-guild/ui/components/button";
import { Card, CardContent, CardHeader } from "@game-guild/ui/components/card";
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
import { EmailCodeSignInForm, type EmailCodeSignInMessages } from "@/components/auth/email-code-sign-in-form";
import { signInSubmitClassName } from "@/components/auth/sign-in-control-styles";

const subscribeToHydration = () => () => undefined;
const accountLinkClassName =
  "inline-flex min-h-7 items-center rounded-sm text-sky-200 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200";

const defaultMessages = {
  heading: "Welcome back",
  email: "Email",
  password: "Password",
  showPassword: "Show password",
  hidePassword: "Hide password",
  forgotPassword: "Forgot password?",
  remember: "Remember me",
  rememberLabel: "Remember me on this device",
  rememberHelp: "Keeps you signed in on this device for up to 30 days.",
  requireEmail: "Email is required.",
  invalidEmail: "Enter a valid email address.",
  requirePassword: "Password is required.",
  submit: "Sign in",
  submitting: "Signing in...",
  verification: "Bot verification challenge",
  verificationFailure: "Complete the security check and try signing in again.",
  incorrectCredentials: "Email or password is incorrect. Try again or reset your password.",
  serviceFailure: "Sign-in is temporarily unavailable. Try again in a moment.",
  rateLimited: "Too many attempts. Wait a moment before trying again.",
  signInFailure: "We couldn’t sign you in. Try again or use another sign-in method.",
};

function getPasswordErrorMessage(error: Error | null, messages: typeof defaultMessages) {
  if (!error) return null;
  const type = "type" in error && typeof error.type === "string" ? error.type.toLowerCase() : "";
  const status = "status" in error ? error.status : undefined;
  if (type === "mfarequired" || type === "emailverificationrequired") return null;
  if (type === "botverificationrequired") return messages.verificationFailure;
  if (type === "credentialssignin") return messages.incorrectCredentials;
  if (status === 429) return messages.rateLimited;
  if (error instanceof TypeError || (typeof status === "number" && status >= 500)) return messages.serviceFailure;
  return messages.signInFailure;
}

export function SignInForm({
  className,
  redirectTo = "/",
  passwordlessLabel,
  providers,
  emailDividerLabel = "Or continue with",
  verificationLabel = "Protected by Cloudflare",
  signUpCopy = { prompt: "Don’t have an account?", label: "Sign up" },
  emailCode,
  initialMethod = "code",
  messages = defaultMessages,
  locale,
  ...props
}: React.ComponentProps<"div"> & {
  redirectTo?: string;
  /** Single passwordless entry (issue #1236): one link to the email-link flow,
   *  which itself offers the email-code alternative. */
  passwordlessLabel?: string;
  providers?: React.ReactNode;
  emailDividerLabel?: string;
  verificationLabel?: string;
  signUpCopy?: { prompt: string; label: string };
  emailCode?: {
    apiUrl: string;
    messages: EmailCodeSignInMessages;
    usePassword: string;
    useCode: string;
  };
  initialMethod?: "code" | "password";
  messages?: typeof defaultMessages;
  locale?: string;
}) {
  const router = useRouter();
  const { signIn, isLoading, error, clearError } = useAuth();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const [verificationFailed, setVerificationFailed] = useState(false);
  const [method, setMethod] = useState(initialMethod);
  const [email, setEmail] = useState("");
  const credentialsRef = useRef<HTMLDivElement>(null);
  const nextFocus = useRef<"email" | "password" | null>(null);
  const usePassword = !emailCode || method === "password";
  const passwordError = getPasswordErrorMessage(error, messages);
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  useEffect(() => {
    if (!nextFocus.current) return;
    const selector = nextFocus.current === "password"
      ? "#password"
      : "form :is(#email, input[autocomplete='one-time-code'], button[type='button']):enabled";
    credentialsRef.current?.querySelector<HTMLElement>(selector)?.focus();
    nextFocus.current = null;
  }, [method]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isHydrated || isLoading) return;
    clearError();
    setFieldErrors({});

    const form = e.currentTarget;
    const formData = new FormData(form);
    const rawEmail = formData.get("email");
    const email = typeof rawEmail === "string" ? rawEmail.trim() : "";
    const rawPassword = formData.get("password");
    const password = typeof rawPassword === "string" ? rawPassword : "";
    const rememberMe = formData.get("rememberMe") === "on";

    if (!email) {
      setFieldErrors({ email: messages.requireEmail });
      form.querySelector<HTMLInputElement>("#email")?.focus();
      return;
    }
    const emailInput = form.querySelector<HTMLInputElement>("#email");
    if (emailInput?.validity.typeMismatch) {
      setFieldErrors({ email: messages.invalidEmail });
      emailInput.focus();
      return;
    }
    if (!password) {
      setFieldErrors({ password: messages.requirePassword });
      form.querySelector<HTMLInputElement>("#password")?.focus();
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
      // Refresh a submitted token. If verification is still in progress, leave it in place.
      if (turnstileToken) {
        setTurnstileToken(null);
        setVerificationAttempt((attempt) => attempt + 1);
      }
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

  const credentials = (
    <div ref={credentialsRef} className="flex flex-col gap-1.5">
      {usePassword && (
          <form
            method="post"
            onSubmit={(event) => {
              void handleSubmit(event);
            }}
            noValidate
            data-auth-ready={isHydrated ? "true" : "false"}
          >
            <FieldGroup className="gap-3 sm:gap-4 [@media(max-width:639px)_and_(max-height:640px)]:gap-2">
              <Field className="gap-1 sm:gap-2">
                <FieldLabel htmlFor="email">{messages.email}</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  value={email}
                  disabled={isLoading}
                  className="h-10 rounded-xl border-slate-500 bg-white/5 px-4 text-base text-white placeholder:text-slate-400 focus-visible:border-sky-300 focus-visible:ring-sky-300/50"
                  aria-invalid={!!fieldErrors.email}
                  onChange={(event) => {
                    setEmail(event.currentTarget.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }));
                  }}
                />
                {fieldErrors.email && (
                  <FieldError className="text-red-300">{fieldErrors.email}</FieldError>
                )}
              </Field>
              <Field className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 sm:gap-y-2">
                <FieldLabel htmlFor="password" className="col-start-1 row-start-1">{messages.password}</FieldLabel>
                <div className="col-span-2 row-start-2">
                  <PasswordInput
                    id="password"
                    name="password"
                    autoComplete="current-password"
                    showPasswordLabel={messages.showPassword}
                    hidePasswordLabel={messages.hidePassword}
                    required
                    disabled={isLoading}
                    className="h-10 rounded-xl border-slate-500 bg-white/5 pl-4 text-base text-white focus-visible:border-sky-300 focus-visible:ring-sky-300/50"
                    aria-invalid={!!fieldErrors.password}
                    onChange={() =>
                      fieldErrors.password &&
                      setFieldErrors((prev) => ({ ...prev, password: "" }))
                    }
                  />
                </div>
                <Link href={redirectTo === "/" ? "/forgot-password" : `/forgot-password?redirectTo=${encodeURIComponent(redirectTo)}`} className={cn(accountLinkClassName, "col-start-2 row-start-1 text-xs sm:text-sm")}>
                  {messages.forgotPassword}
                </Link>
                {fieldErrors.password && (
                  <FieldError className="col-span-2 text-red-300">{fieldErrors.password}</FieldError>
                )}
              </Field>
              <Field className="gap-1">
                <label
                  htmlFor="rememberMe"
                  className="flex min-h-6 cursor-pointer items-center gap-2 text-sm text-slate-300 select-none"
                >
                  {/* Remember-me defaults on: an explicit opt-out covers the
                      "private device" case; the common case stays signed in. */}
                  <Checkbox
                    id="rememberMe"
                    name="rememberMe"
                    defaultChecked
                    disabled={isLoading}
                    aria-label={messages.rememberLabel}
                    aria-describedby="sign-in-remember-description"
                    className="border-slate-400 data-[checked]:border-sky-300 data-[checked]:bg-sky-300 data-[checked]:text-slate-950"
                  />
                  {messages.remember}
                </label>
                <FieldDescription id="sign-in-remember-description" className="hidden text-xs text-slate-400 sm:block">
                  {messages.rememberHelp}
                </FieldDescription>
              </Field>
              <Field className="gap-2 sm:gap-3">
                <TurnstileWidget
                  key={verificationAttempt}
                  onToken={(token) => {
                    setTurnstileToken(token);
                    if (token) setVerificationFailed(false);
                  }}
                  onError={() => setVerificationFailed(true)}
                  action="sign-in"
                  id="sign-in-turnstile"
                  appearance="adaptive"
                  compactLabel={verificationLabel}
                  accessibleLabel={messages.verification}
                  language={locale?.toLowerCase()}
                  theme="dark"
                  responsive
                />
                {(passwordError || verificationFailed) && (
                  <FieldError role="alert" className="text-red-300">
                    {passwordError || messages.verificationFailure}
                  </FieldError>
                )}
                <Button
                  type="submit"
                  size="lg"
                  className={cn(signInSubmitClassName, "h-auto px-3 py-2 whitespace-normal")}
                  disabled={isLoading || !isHydrated}
                >
                  {isLoading ? messages.submitting : messages.submit}
                </Button>
                {!emailCode && passwordlessLabel && (
                  <div className="text-center text-sm">
                    <Link
                      href={`/magic-link?redirectTo=${encodeURIComponent(redirectTo)}`}
                      className={accountLinkClassName}
                    >
                      {passwordlessLabel}
                    </Link>
                  </div>
                )}
              </Field>
            </FieldGroup>
          </form>
      )}
      {emailCode && (
        <EmailCodeSignInForm
          active={!usePassword}
          apiUrl={emailCode.apiUrl}
          messages={emailCode.messages}
          email={email}
          onEmailChange={setEmail}
          redirectTo={redirectTo}
          hydrated={isHydrated}
        />
      )}
      {emailCode && (
        <p className="flex justify-center text-xs">
          <Link
            href={{
              pathname: "/sign-in",
              query: usePassword ? { redirectTo } : { redirectTo, method: "password" },
            }}
            className={cn(accountLinkClassName, "min-h-8 px-2 text-slate-300 hover:text-sky-200")}
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              clearError();
              setFieldErrors({});
              setTurnstileToken(null);
              setVerificationFailed(false);
              nextFocus.current = !usePassword && email.trim() ? "password" : "email";
              setMethod(usePassword ? "code" : "password");
            }}
          >
            {usePassword ? emailCode.useCode : emailCode.usePassword}
          </Link>
        </p>
      )}
    </div>
  );

  const divider = (
    <div className="flex items-center gap-3 text-xs text-slate-400">
      <div aria-hidden="true" className="h-px flex-1 bg-white/10" />
      <span className="text-center">{emailDividerLabel}</span>
      <div aria-hidden="true" className="h-px flex-1 bg-white/10" />
    </div>
  );

  return (
    <div className={cn("@container flex flex-col gap-2 sm:gap-6", className)} data-auth-screen="sign-in" {...props}>
      <Card className="gap-7 bg-slate-900 text-white ring-white/10 [--card-spacing:max(var(--card-min-inset),calc((100cqw_-_300px)/2))] [--card-min-inset:0.875rem] [@media(max-width:639px)_and_(max-height:640px)]:gap-3 [@media(max-width:639px)_and_(max-height:640px)]:[--card-min-inset:0.75rem]">
        <CardHeader>
          <h1 className="text-start font-heading text-[1.375rem] leading-tight font-semibold tracking-tight sm:text-center sm:text-3xl">
            {messages.heading}
          </h1>
        </CardHeader>
        <CardContent>
          <div className="flex w-full flex-col gap-7 sm:gap-6 [@media(max-width:639px)_and_(max-height:640px)]:gap-3" data-sign-in-controls>
            {credentials}
            {providers && (
              <div className="invisible absolute flex h-0 w-full flex-col gap-7 overflow-hidden has-[[data-sign-in-provider]]:visible has-[[data-sign-in-provider]]:static has-[[data-sign-in-provider]]:h-auto has-[[data-sign-in-provider]]:overflow-visible sm:gap-6 [@media(max-width:639px)_and_(max-height:640px)]:gap-3">
                {divider}
                {providers}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <p className="text-center text-sm text-slate-300">
        {signUpCopy.prompt}{" "}
        <Link
          href={redirectTo ? `/sign-up?redirectTo=${encodeURIComponent(redirectTo)}` : "/sign-up"}
          className={accountLinkClassName}
        >
          {signUpCopy.label}
        </Link>
      </p>
    </div>
  );
}
