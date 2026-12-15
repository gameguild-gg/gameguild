'use client';

import { type FormEvent, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { getPathname, Link } from '@/i18n/navigation';
import { AccountCard, accountLinkClassName } from '@/components/auth/account-card';
import { AccountVerification } from '@/components/auth/account-verification';
import { accountSubmitClassName } from '@/components/auth/sign-in-control-styles';
import { PasswordInput } from '@/components/ui/password-input';
import { recoverFromStaleServerAction } from '@/lib/auth/server-action-errors';
import { Button } from '@game-guild/ui/components/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@game-guild/ui/components/field';

const subscribeToHydration = () => () => undefined;

type ActionResult = { success: true; data: void } | { success: false; error: string };
type PasswordField = 'new-password' | 'confirm-password';

interface ResetPasswordFormProps {
  token: string;
  onReset: (token: string, newPassword: string, confirmPassword: string, turnstileToken?: string | null) => Promise<ActionResult>;
}

export function ResetPasswordForm({ token, onReset }: ResetPasswordFormProps) {
  const locale = useLocale();
  const t = useTranslations('accountForm');
  const fields = useTranslations('signIn.passwordForm');
  const passwordPolicy = useTranslations('passwordChange');
  const isHydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const [fieldError, setFieldError] = useState<{ field: PasswordField; message: string } | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<'updated' | 'invalid' | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const invalidLink = !token.trim() || result === 'invalid';

  useEffect(() => {
    if (result) headingRef.current?.focus();
  }, [result]);

  function clearError(field: PasswordField) {
    if (fieldError?.field === field) setFieldError(null);
    if (requestError) setRequestError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isHydrated || isLoading || invalidLink) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const passwordInput = data.get('new-password');
    const confirmInput = data.get('confirm-password');
    const password = typeof passwordInput === 'string' ? passwordInput : '';
    const confirmation = typeof confirmInput === 'string' ? confirmInput : '';
    setFieldError(null);
    setRequestError(null);

    const invalidField = password.length < 8 ? 'new-password' : confirmation !== password ? 'confirm-password' : null;
    if (invalidField) {
      const message = invalidField === 'new-password'
        ? (password ? t('signUp.shortPassword') : fields('requirePassword'))
        : (confirmation ? t('signUp.mismatch') : t('signUp.confirmRequired'));
      setFieldError({ field: invalidField, message });
      form.querySelector<HTMLInputElement>(`#${invalidField}`)?.focus();
      return;
    }

    setIsLoading(true);
    try {
      const response = await onReset(token, password, confirmation, turnstileToken);
      if (response.success) {
        setResult('updated');
      } else if (/invalid.*(?:token|link)|(?:token|link).*(?:invalid|expired|used)/i.test(response.error)) {
        setResult('invalid');
      } else if (/password.*(?:must|too common|cannot reuse)/i.test(response.error)) {
        setFieldError({
          field: 'new-password',
          message: /reuse/i.test(response.error) ? t('reset.reused') : passwordPolicy('hintLine'),
        });
      } else if (/rate limit|too many/i.test(response.error)) {
        setRequestError(t('limited'));
      } else if (/bot check|captcha/i.test(response.error)) {
        setRequestError(t('verificationFailed'));
      } else {
        setRequestError(t('reset.failed'));
      }
    } catch (error) {
      if (!recoverFromStaleServerAction(error)) setRequestError(t('reset.failed'));
    } finally {
      setTurnstileToken(null);
      setAttempt((value) => value + 1);
      setIsLoading(false);
    }
  }

  if (invalidLink || result === 'updated') {
    const invitations = getPathname({ locale, href: '/workspace/invitations' });
    return (
      <AccountCard
        screen="reset-password"
        heading={t(invalidLink ? 'reset.invalidTitle' : 'reset.updated')}
        headingRef={headingRef}
        description={t(invalidLink ? 'reset.invalidDescription' : 'reset.updatedDescription')}
      >
        <Button
          render={
            <Link href={invalidLink ? '/forgot-password' : {
              pathname: '/sign-in',
              query: { method: 'password', redirectTo: invitations },
            }} />
          }
          nativeButton={false}
          className={accountSubmitClassName}
        >
          {t(invalidLink ? 'reset.request' : 'reset.signIn')}
        </Button>
      </AccountCard>
    );
  }

  const passwordError = fieldError?.field === 'new-password' ? fieldError.message : undefined;
  const confirmationError = fieldError?.field === 'confirm-password' ? fieldError.message : undefined;

  return (
    <AccountCard
      screen="reset-password"
      heading={t('reset.title')}
      footer={
        <Link href="/forgot-password" className={`${accountLinkClassName} min-h-10`}>
          {t('reset.request')}
        </Link>
      }
    >
      <form method="post" onSubmit={(event) => void handleSubmit(event)} noValidate aria-busy={isLoading}>
        <FieldGroup className="gap-3 sm:gap-4 [@media(max-width:639px)_and_(max-height:640px)]:gap-2">
          <Field className="gap-1 sm:gap-2">
            <FieldLabel htmlFor="new-password">{t('reset.password')}</FieldLabel>
            <PasswordInput
              id="new-password"
              name="new-password"
              autoComplete="new-password"
              enterKeyHint="next"
              showPasswordLabel={fields('showPassword')}
              hidePasswordLabel={fields('hidePassword')}
              required
              minLength={8}
              disabled={isLoading}
              className="pl-4"
              aria-invalid={Boolean(passwordError)}
              aria-describedby="new-password-help"
              onChange={() => clearError('new-password')}
            />
            {passwordError ? (
              <FieldError id="new-password-help" className="text-red-300">{passwordError}</FieldError>
            ) : (
              <FieldDescription id="new-password-help" className="text-xs text-zinc-400">
                {passwordPolicy('hintLine')}
              </FieldDescription>
            )}
          </Field>
          <Field className="gap-1 sm:gap-2">
            <FieldLabel htmlFor="confirm-password">{t('signUp.confirm')}</FieldLabel>
            <PasswordInput
              id="confirm-password"
              name="confirm-password"
              autoComplete="new-password"
              enterKeyHint="go"
              showPasswordLabel={t('signUp.showConfirm')}
              hidePasswordLabel={t('signUp.hideConfirm')}
              required
              disabled={isLoading}
              className="pl-4"
              aria-invalid={Boolean(confirmationError)}
              aria-describedby={confirmationError ? 'confirm-password-error' : undefined}
              onChange={() => clearError('confirm-password')}
            />
            {confirmationError && (
              <FieldError id="confirm-password-error" className="text-red-300">{confirmationError}</FieldError>
            )}
          </Field>
          <Field className="gap-2">
            <AccountVerification key={attempt} action="reset-password" onToken={setTurnstileToken} />
            {requestError && <FieldError className="text-red-300">{requestError}</FieldError>}
            <Button type="submit" disabled={!isHydrated || isLoading} className={accountSubmitClassName}>
              {t(isLoading ? 'reset.pending' : 'reset.submit')}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </AccountCard>
  );
}
