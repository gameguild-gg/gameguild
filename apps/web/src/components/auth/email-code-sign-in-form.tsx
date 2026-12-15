"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useAuth } from "@game-guild/client/react";
import { Button } from "@game-guild/ui/components/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@game-guild/ui/components/field";
import { Input } from "@game-guild/ui/components/input";
import { useRouter } from "@/i18n/navigation";
import { EmailCodeVerifyPanel, secondsUntil } from "./email-code-verify-panel";
import { signInSubmitClassName } from "./sign-in-control-styles";

export interface EmailCodeSignInMessages {
  emailLabel: string;
  emailPlaceholder: string;
  emailHelp: string;
  invalidEmail: string;
  send: string;
  sending: string;
  requestError: string;
  sent: string;
  codeLabel: string;
  verify: string;
  verifyError: string;
  unavailable: string;
  expired: string;
  resend: string;
  resendWait: string;
  changeEmail: string;
}

const inputClassName =
  "h-10 rounded-xl border-slate-500 bg-white/5 px-4 text-base text-white placeholder:text-slate-400 focus-visible:border-sky-300 focus-visible:ring-sky-300/50";
const codeInputId = "sign-in-email-code";

export function EmailCodeSignInForm({
  active,
  apiUrl,
  email,
  onEmailChange,
  redirectTo,
  messages,
  hydrated,
}: {
  active: boolean;
  apiUrl: string;
  email: string;
  onEmailChange: (email: string) => void;
  redirectTo: string;
  messages: EmailCodeSignInMessages;
  hydrated: boolean;
}) {
  const router = useRouter();
  const { signIn } = useAuth();
  const [requestedCode, setRequestedCode] = useState<{ email: string; resendAt: number; expiresAt: number } | null>(null);
  const [now, setNow] = useState(0);
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ email: string; message: string; invalidEmail?: true } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const returnToEmail = useRef(false);
  const address = email.trim();
  const delivery = requestedCode?.email.toLowerCase() === address.toLowerCase() ? requestedCode : null;
  const currentFeedback = feedback?.email.toLowerCase() === address.toLowerCase() ? feedback : null;
  const error = currentFeedback?.message;
  const invalidEmail = currentFeedback?.invalidEmail === true;

  useEffect(() => {
    if (!delivery) {
      if (returnToEmail.current) {
        formRef.current?.querySelector<HTMLInputElement>("#email")?.focus();
        returnToEmail.current = false;
      }
      return;
    }
    formRef.current?.querySelector<HTMLInputElement>(`#${codeInputId}`)?.focus();
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [delivery]);

  async function sendCode(address: string) {
    if (!hydrated || pending || !address) return;
    setPending(true);
    setFeedback(null);
    try {
      const response = await fetch(`${apiUrl.replace(/\/+$/, "")}/v1/auth/email-code:request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address }),
        cache: "no-store",
        credentials: "omit",
      });
      if (!response.ok) {
        setFeedback({ email: address, message: messages.requestError });
        return;
      }
      const { expiresInMinutes } = await response.json() as { expiresInMinutes?: number };
      const receivedAt = Date.now();
      const expiresAfter = typeof expiresInMinutes === "number" && expiresInMinutes > 0 ? expiresInMinutes : 10;
      setNow(receivedAt);
      setRequestedCode({ email: address, resendAt: receivedAt + 60_000, expiresAt: receivedAt + expiresAfter * 60_000 });
      setCode("");
    } catch {
      setFeedback({ email: address, message: messages.requestError });
    } finally {
      setPending(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || pending) return;
    if (!delivery) {
      const emailInput = event.currentTarget.querySelector<HTMLInputElement>("#email");
      if (emailInput && !emailInput.validity.valid) {
        setFeedback({ email: address, message: messages.invalidEmail, invalidEmail: true });
        emailInput.focus();
        return;
      }
      await sendCode(address);
      return;
    }
    if (!/^\d{6}$/.test(code) || Date.now() >= delivery.expiresAt) return;
    setPending(true);
    setFeedback(null);
    try {
      await signIn("credentials", { emailCode: code, emailCodeEmail: delivery.email, redirectTo });
    } catch (failure) {
      if (failure instanceof Error && "type" in failure && failure.type === "MfaRequired") {
        router.replace({ pathname: "/sign-in/2fa", query: { redirectTo } });
        return;
      }
      const status = failure instanceof Error && "status" in failure ? failure.status : undefined;
      const unavailable = failure instanceof TypeError || (typeof status === "number" && status >= 500);
      setFeedback({ email: delivery.email, message: unavailable ? messages.unavailable : messages.verifyError });
    } finally {
      setPending(false);
    }
  }

  if (!active) return null;

  const codeExpired = delivery !== null && now >= delivery.expiresAt;
  const resendIn = delivery ? secondsUntil(delivery.resendAt, now) : 0;

  return (
    <form ref={formRef} method="post" noValidate onSubmit={(event) => void handleSubmit(event)} data-auth-ready={hydrated}>
      {delivery ? (
        <EmailCodeVerifyPanel
          inputId={codeInputId}
          codeLabel={messages.codeLabel}
          value={code}
          onValueChange={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))}
          statusMessage={codeExpired ? messages.expired : messages.sent.replace("{email}", () => delivery.email)}
          errorMessage={error}
          codeExpired={codeExpired}
          pending={pending}
          resendIn={resendIn}
          submitLabel={messages.verify}
          submitDisabled={code.length !== 6}
          resendLabel={messages.resend}
          resendInLabel={messages.resendWait.replace("{seconds}", String(resendIn))}
          onResend={() => Date.now() >= delivery.resendAt ? sendCode(delivery.email) : undefined}
          cancelLabel={messages.changeEmail}
          onCancel={() => {
            returnToEmail.current = true;
            setRequestedCode(null);
            setCode("");
            setFeedback(null);
          }}
          inputClassName={inputClassName}
          submitClassName={signInSubmitClassName}
        />
      ) : (
        <FieldGroup className="gap-6 [@media(max-width:639px)_and_(max-height:640px)]:gap-3">
          <Field className="gap-2 [@media(max-width:639px)_and_(max-height:640px)]:gap-1">
            <FieldLabel htmlFor="email">{messages.emailLabel}</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              aria-describedby={invalidEmail ? "sign-in-email-help sign-in-email-error" : "sign-in-email-help"}
              aria-invalid={invalidEmail}
              placeholder={messages.emailPlaceholder}
              required
              value={email}
              disabled={pending}
              onChange={(event) => {
                onEmailChange(event.currentTarget.value);
                setFeedback(null);
              }}
              className={inputClassName}
            />
            <FieldDescription id="sign-in-email-help" className="text-xs text-slate-400">
              {messages.emailHelp}
            </FieldDescription>
          </Field>
          {error && <FieldError id="sign-in-email-error" role="alert" className="text-red-300">{error}</FieldError>}
          <Button size="lg" type="submit" className={signInSubmitClassName} disabled={!hydrated || pending || !email.trim()}>
            {pending ? messages.sending : messages.send}
          </Button>
        </FieldGroup>
      )}
    </form>
  );
}
