"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useAuth } from "@game-guild/client/react";
import { Link } from "@/i18n/navigation";
import { AccountCard, accountLinkClassName } from "@/components/auth/account-card";
import { accountSubmitClassName } from "@/components/auth/sign-in-control-styles";
import { cn } from "@/lib/utils";
import { recoverFromStaleServerAction } from "@/lib/auth/server-action-errors";
import {
  MAX_VERIFICATION_TOKEN_LENGTH,
  VERIFICATION_RESEND_COOLDOWN_MS,
} from "@/lib/auth/email-verification";
import { markSessionEmailVerified } from "@/lib/auth/email-verification-session";
import {
  resendVerificationEmailAction,
  verifyEmailAction,
} from "@/lib/auth/password-actions";
import { Button } from "@game-guild/ui/components/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@game-guild/ui/components/field";
import { Input } from "@game-guild/ui/components/input";

const subscribeToHydration = () => () => undefined;

/**
 * Why the visitor is on the page. Sign-up dispatched the verification email
 * itself. A sign-in interrupted by the verification policy did not send one,
 * and the visitor is not signed in until the address is verified. Any other
 * entry is a return visit, typically from the reminder banner.
 */
export type VerifyPageOrigin = "sign-up" | "sign-in" | "returning";

export type VerifyPageState =
  /** Waiting for the visitor to open the emailed link, or paste its token. */
  | { kind: "pending"; email: string; origin: VerifyPageOrigin }
  /** The token was consumed and the address is verified. `signInAgain`: the
   * sign-in that led here was interrupted, so the visitor has to sign in again. */
  | { kind: "verified"; email: string; signInAgain: boolean }
  /** The token was invalid, expired or already used. */
  | { kind: "failed"; email: string };

type Notice = { action: "verify" | "resend"; tone: "error" | "success"; text: string } | null;

const secondaryButtonClassName = "min-h-10 w-full rounded-xl border-white/10 text-zinc-200 hover:bg-white/10 hover:text-white sm:min-h-11";

/**
 * Email-verification page (#1298 J1).
 *
 * The API's artifact is a 32-character token inside a deep link; the page is
 * reached three ways. With `?token=` the server already consumed it before
 * rendering, so this component starts on the outcome. With `?email=` it is the
 * "check your inbox" interstitial: a paste-token fallback for clients that
 * strip links, and a send button that mirrors the API's two-minute resend
 * window. With neither, the server bounces to /sign-in.
 */
export function VerifyPageContent({
  state,
  redirectTo,
  signInPath = "/sign-in",
  signUpPath = "/sign-up",
  signedIn,
}: {
  state: VerifyPageState;
  /** Where "Continue" and "Skip for now" go; already allow-listed by the caller. */
  redirectTo: string;
  signInPath?: string;
  signUpPath?: string;
  signedIn: boolean;
}) {
  const t = useTranslations("emailVerification");
  const { signOut } = useAuth();
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<VerifyPageState>(state);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<"verify" | "resend" | null>(null);
  // Sign-up dispatches the email itself, so a fresh account starts inside the
  // resend window. The number on screen is only rendered once hydrated, so
  // the server and the client never disagree about it.
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(() =>
    state.kind === "pending" && state.origin === "sign-up" ? Date.now() + VERIFICATION_RESEND_COOLDOWN_MS : null,
  );
  // Whether an email was sent from this page: decides "Send" versus "Resend".
  const [sentHere, setSentHere] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const counting = cooldownUntil !== null && cooldownUntil > now;
  const secondsLeft =
    cooldownUntil === null ? 0 : Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

  useEffect(() => {
    if (!counting) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [counting]);

  const previousView = useRef(view.kind);
  useEffect(() => {
    if (previousView.current !== view.kind) headingRef.current?.focus();
    previousView.current = view.kind;
  }, [view.kind]);

  useEffect(() => {
    if (view.kind !== "verified") return;
    // Tell the signed-in session about the new verdict so the reminder banner
    // goes away without a new sign-in. A pasted token never reaches the page
    // URL, and the server lands a verified link on a token-free address, so
    // there is nothing to strip from the address bar here.
    void markSessionEmailVerified().catch(() => undefined);
  }, [view]);

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isHydrated || busy) return;
    const token = (new FormData(event.currentTarget).get("token") as string).trim();
    if (!token) {
      setNotice({ action: "verify", tone: "error", text: t("tokenRequired") });
      event.currentTarget.querySelector("input")?.focus();
      return;
    }

    setBusy("verify");
    setNotice(null);
    try {
      const result = await verifyEmailAction(token);
      if (!result.success) {
        setNotice({ action: "verify", tone: "error", text: t("tokenRejected") });
        return;
      }
      setView({
        kind: "verified",
        email: view.email,
        signInAgain: view.kind === "pending" && view.origin === "sign-in",
      });
    } catch (error) {
      if (recoverFromStaleServerAction(error)) return;
      setNotice({ action: "verify", tone: "error", text: t("tokenRejected") });
    } finally {
      setBusy(null);
    }
  }

  async function handleResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isHydrated || busy || counting) return;
    const email =
      view.kind === "failed"
        ? (new FormData(event.currentTarget).get("email") as string).trim()
        : view.email;
    if (!email) return;

    setBusy("resend");
    setNotice(null);
    try {
      const result = await resendVerificationEmailAction(email);
      if (!result.success) {
        setNotice({ action: "resend", tone: "error", text: t("resendFailed") });
        return;
      }
      const sentAt = Date.now();
      setNow(sentAt);
      setCooldownUntil(sentAt + VERIFICATION_RESEND_COOLDOWN_MS);
      setSentHere(true);
      setNotice({ action: "resend", tone: "success", text: t("resendSent") });
      if (view.kind === "failed") setView({ kind: "pending", email, origin: "returning" });
    } catch (error) {
      if (recoverFromStaleServerAction(error)) return;
      setNotice({ action: "resend", tone: "error", text: t("resendFailed") });
    } finally {
      setBusy(null);
    }
  }

  // An interrupted sign-in issued no session: the visitor signs in again,
  // back to where they were heading.
  function continueTo() {
    window.location.href =
      view.kind === "verified" && (view.signInAgain || !signedIn)
        ? `${signInPath}?redirectTo=${encodeURIComponent(redirectTo)}`
        : redirectTo;
  }

  const verifying = busy === "verify";
  const resending = busy === "resend";

  if (view.kind === "verified") {
    return (
      <AccountCard
        screen="verify"
        data-testid="email-verification-verified"
        heading={t("verifiedTitle")}
        headingRef={headingRef}
        description={view.signInAgain || !signedIn ? t("verifiedDescriptionSignIn") : undefined}
      >
        <Button type="button" disabled={!isHydrated} onClick={continueTo} className={accountSubmitClassName} data-testid="email-verification-continue">
          {t("continue")}
        </Button>
      </AccountCard>
    );
  }

  const resendNotice = notice?.action === "resend" && (
    <p
      role={notice.tone === "error" ? "alert" : "status"}
      data-testid={`email-verification-${notice.tone}`}
      className={cn("text-sm", notice.tone === "error" ? "text-red-300" : "text-zinc-200")}
    >
      {notice.text}
    </p>
  );

  if (view.kind === "failed") {
    return (
      <AccountCard screen="verify" heading={t("failedTitle")} headingRef={headingRef} description={t("failedDescription")}>
        <form method="post" onSubmit={(event) => void handleResend(event)} aria-busy={resending}>
          <FieldGroup className="gap-3 sm:gap-4">
            <Field className="gap-1 sm:gap-2">
              <FieldLabel htmlFor="email-verification-email">{t("emailLabel")}</FieldLabel>
              <Input
                id="email-verification-email"
                name="email"
                type="email"
                autoComplete="email"
                enterKeyHint="send"
                defaultValue={view.email}
                required
                disabled={resending}
                className="px-4"
              />
            </Field>
            {resendNotice}
            <Button type="submit" disabled={!isHydrated || resending} className={accountSubmitClassName} data-testid="email-verification-request">
              {t(resending ? "sending" : "requestNew")}
            </Button>
          </FieldGroup>
        </form>
      </AccountCard>
    );
  }

  const interruptedSignIn = view.origin === "sign-in";
  const tokenError = notice?.action === "verify" ? notice.text : undefined;
  const sendForm = (
    <form method="post" onSubmit={(event) => void handleResend(event)} aria-busy={resending}>
      <FieldGroup className="gap-2">
        {resendNotice}
        <Button
          type="submit"
          variant={interruptedSignIn ? "default" : "outline"}
          disabled={!isHydrated || busy !== null || counting}
          className={interruptedSignIn ? accountSubmitClassName : secondaryButtonClassName}
          data-testid="email-verification-resend"
        >
          {resending
            ? t("sending")
            : isHydrated && counting
              ? t("resendCountdown", { seconds: secondsLeft })
              : view.origin === "sign-up" || sentHere
                ? t("resend")
                : t("send")}
        </Button>
      </FieldGroup>
    </form>
  );

  const footer = (
    <div className="flex flex-wrap items-center justify-center gap-x-4 text-balance">
      {view.origin === "sign-up" && (
        <button type="button" disabled={!isHydrated} className={cn(accountLinkClassName, "min-h-10")} onClick={continueTo} data-testid="email-verification-skip">
          {t("skip")}
        </button>
      )}
      {signedIn && (
        <button
          type="button"
          className={cn(accountLinkClassName, "min-h-10")}
          disabled={!isHydrated}
          onClick={() => void signOut({ redirectTo: signUpPath })}
          data-testid="email-verification-sign-out"
        >
          {t("wrongEmail")}
        </button>
      )}
      {interruptedSignIn && (
        <Link
          href={`/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`}
          className={cn(accountLinkClassName, "min-h-10")}
          data-testid="email-verification-different-account"
        >
          {t("differentAccount")}
        </Link>
      )}
    </div>
  );

  return (
    <AccountCard
      screen="verify"
      heading={t(interruptedSignIn ? "signInTitle" : "title")}
      headingRef={headingRef}
      description={t(interruptedSignIn && !sentHere ? "descriptionSignIn" : "description", { email: view.email })}
      footer={view.origin === "sign-up" || signedIn || interruptedSignIn ? footer : undefined}
    >
      <FieldGroup className="gap-4 sm:gap-5 [@media(max-width:639px)_and_(max-height:640px)]:gap-3">
        {interruptedSignIn && sendForm}
        <form method="post" onSubmit={(event) => void handleVerify(event)} aria-busy={verifying} noValidate>
          <FieldGroup className="gap-3 sm:gap-4">
            <Field className="gap-1 sm:gap-2">
              <FieldLabel htmlFor="email-verification-token">{t("tokenLabel")}</FieldLabel>
              <Input
                id="email-verification-token"
                name="token"
                type="text"
                autoComplete="one-time-code"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="go"
                maxLength={MAX_VERIFICATION_TOKEN_LENGTH}
                required
                disabled={verifying}
                aria-invalid={Boolean(tokenError)}
                aria-describedby="email-verification-token-help"
                className="px-4 font-mono"
                onChange={() => {
                  if (tokenError) setNotice(null);
                }}
              />
              {tokenError ? (
                <FieldError id="email-verification-token-help" className="text-red-300" data-testid="email-verification-error">
                  {tokenError}
                </FieldError>
              ) : (
                <FieldDescription id="email-verification-token-help" className="text-xs text-zinc-400">
                  {t("tokenDescription")}
                </FieldDescription>
              )}
            </Field>
            <Button
              type="submit"
              variant={interruptedSignIn ? "outline" : "default"}
              disabled={!isHydrated || busy !== null}
              className={interruptedSignIn ? secondaryButtonClassName : accountSubmitClassName}
              data-testid="email-verification-submit"
            >
              {t(verifying ? "verifying" : "verify")}
            </Button>
          </FieldGroup>
        </form>
        {!interruptedSignIn && sendForm}
      </FieldGroup>
    </AccountCard>
  );
}
