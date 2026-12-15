'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@game-guild/ui/components/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@game-guild/ui/components/field';
import { Input } from '@game-guild/ui/components/input';
import { AccountCard, accountLinkClassName } from '@/components/auth/account-card';
import { AccountVerification } from '@/components/auth/account-verification';
import { accountSubmitClassName } from '@/components/auth/sign-in-control-styles';

type ActionResult<T> = { success: true; data: T } | { success: false; error: string };

interface ForgotPasswordFormProps extends React.ComponentProps<'div'> {
  onRequestReset?: (email: string, turnstileToken?: string | null) => Promise<ActionResult<void>>;
  initialEmail?: string;
  redirectTo?: string;
}

export function ForgotPasswordForm({ className, initialEmail = '', onRequestReset, redirectTo, ...props }: ForgotPasswordFormProps) {
  const t = useTranslations('accountForm');
  const fields = useTranslations('signIn.passwordForm');
  const example = useTranslations('emailCode.request');
  const [email, setEmail] = useState(initialEmail);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const emailRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const signInHref = redirectTo ? `/sign-in?method=password&redirectTo=${encodeURIComponent(redirectTo)}` : '/sign-in';

  useEffect(() => {
    if (isSubmitted) headingRef.current?.focus();
  }, [isSubmitted]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isLoading) return;
    setRequestError(null);

    if (!email.trim() || emailRef.current?.validity.typeMismatch) {
      setEmailError(fields(email.trim() ? 'invalidEmail' : 'requireEmail'));
      emailRef.current?.focus();
      return;
    }

    setIsLoading(true);
    try {
      const result = await onRequestReset?.(email.trim(), turnstileToken);
      if (result?.success) {
        setIsSubmitted(true);
      } else if (result && /rate limit|too many/i.test(result.error)) {
        setRequestError(t('limited'));
      } else if (result && /bot check|captcha/i.test(result.error)) {
        setRequestError(t('verificationFailed'));
      } else {
        setRequestError(t('recovery.failed'));
      }
    } catch {
      setRequestError(t('recovery.failed'));
    } finally {
      // Retry with a fresh single-use token, even after a successful request.
      setTurnstileToken(null);
      setAttempt((value) => value + 1);
      setIsLoading(false);
    }
  }

  const backLink = (
    <Link href={signInHref} className={cn(accountLinkClassName, 'min-h-10')}>
      {t('recovery.back')}
    </Link>
  );

  return (
    <AccountCard
      screen="forgot-password"
      className={className}
      heading={t(isSubmitted ? 'recovery.sent' : 'recovery.title')}
      headingRef={headingRef}
      description={isSubmitted
        ? t.rich('recovery.sentDescription', {
            address: (text) => <strong className="font-semibold text-white">{text}</strong>,
            email: email.trim(),
          })
        : t('recovery.description')}
      footer={isSubmitted ? (
        <>
          {t('recovery.retryPrompt')}{' '}
          <button type="button" className={cn(accountLinkClassName, 'min-h-10')} onClick={() => setIsSubmitted(false)}>
            {t('recovery.retry')}
          </button>
        </>
      ) : backLink}
      {...props}
    >
      {isSubmitted ? (
        <Link href={signInHref} className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-guild-accent font-bold text-zinc-950 hover:bg-guild-hover active:bg-guild-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-guild-accent">
          {t('recovery.back')}
        </Link>
      ) : (
        <form method="post" onSubmit={(event) => void handleSubmit(event)} noValidate aria-busy={isLoading}>
          <FieldGroup className="gap-6 [@media(max-width:639px)_and_(max-height:640px)]:gap-3">
            <Field className="gap-1 sm:gap-2">
              <FieldLabel htmlFor="email">{fields('email')}</FieldLabel>
              <Input
                ref={emailRef}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                enterKeyHint="send"
                placeholder={example('emailPlaceholder')}
                className="px-4"
                required
                disabled={isLoading}
                autoFocus={attempt > 0}
                aria-invalid={!!emailError}
                aria-describedby={emailError ? 'email-error' : undefined}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError(null);
                  setRequestError(null);
                }}
              />
              {emailError && <FieldError id="email-error" className="text-red-300">{emailError}</FieldError>}
            </Field>
            <Field className="gap-2">
              <AccountVerification key={attempt} onToken={setTurnstileToken} action="forgot-password" />
              {requestError && <FieldError className="text-red-300">{requestError}</FieldError>}
              <Button type="submit" className={accountSubmitClassName} disabled={isLoading}>
                {isLoading ? t('recovery.pending') : t('recovery.submit')}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      )}
    </AccountCard>
  );
}
