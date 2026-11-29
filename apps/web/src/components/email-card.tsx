'use client';

import { type FormEvent, type MouseEvent, useEffect, useState } from 'react';
import { useSession } from '@game-guild/client/react';
import { toast } from 'sonner';
import { Button } from '@game-guild/ui/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@game-guild/ui/components/input';
import {
  confirmEmailChangeAction,
  type EmailChangeConfirmResult,
  type EmailChangeRequestResult,
  type EmailChangeActionStatus,
  requestEmailChangeAction,
} from '@/lib/auth/email-change-action';
import { recoverFromStaleServerAction } from '@/lib/auth/server-action-errors';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

/** Whole seconds left until a deadline, never negative. */
export function secondsUntil(deadline: number, now: number) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

/** A code's life in minutes, for a sentence. */
export function minutesLive(expiresInSeconds: number | undefined) {
  return expiresInSeconds ? Math.round(expiresInSeconds / 60) : 0;
}

/** The text a form field holds; a field that is not text reads as empty. */
function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

type Stage =
  | { kind: 'idle' }
  /** A code went to the new address and is waiting to be typed, until it expires. */
  | { kind: 'confirming'; newEmail: string; emailMasked: string; minutes: number; codeExpiresAt: number | null };

type Outcome = EmailChangeRequestResult | EmailChangeConfirmResult;

/**
 * The resend window as one piece of state. Its deadline and its countdown go
 * together: a number left without its deadline has nothing to tick it down.
 */
type ResendWindow = { deadline: number; secondsLeft: number } | null;

/**
 * Email card for the account settings page (#1380, part D.3). Asking for a
 * change sends a code to the new address; typing it commits the change. The
 * session's email is refreshed through useSession().update(), so the page
 * shows the new address without a sign-in.
 */
export function EmailCard() {
  const t = useTranslations('emailChange');
  const { data: session, update } = useSession();
  const [pending, setPending] = useState(false);
  const [stage, setStage] = useState<Stage>({ kind: 'idle' });
  const [resend, setResend] = useState<ResendWindow>(null);
  const [codeExpired, setCodeExpired] = useState(false);

  const currentEmail = session?.user?.email;
  const confirming = stage.kind === 'confirming';
  const resendDeadline = resend?.deadline ?? null;
  const resendIn = resend?.secondsLeft ?? 0;

  // Seeded from the API's own number of seconds and measured against a deadline,
  // so a request is never offered before the API will accept one.
  useEffect(() => {
    if (resendDeadline === null) {
      return;
    }
    // A functional update, keyed on the window itself: a tick that was already queued
    // when the window closed finds no window and writes nothing.
    const tick = () =>
      setResend((current) => current && { ...current, secondsLeft: secondsUntil(current.deadline, Date.now()) });
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [resendDeadline]);

  function openResendWindow(seconds: number) {
    if (!seconds) {
      return;
    }
    setResend({ secondsLeft: seconds, deadline: Date.now() + seconds * 1000 });
  }

  function clearResendWindow() {
    setResend(null);
  }

  // The API says how long the code lives. Once that is over, the step stops offering a
  // confirmation that cannot succeed, and says why instead of letting the user find out.
  useEffect(() => {
    if (stage.kind !== 'confirming' || stage.codeExpiresAt === null) {
      return;
    }
    const expire = () => {
      setCodeExpired(true);
      clearResendWindow();
    };
    const timer = window.setTimeout(expire, Math.max(0, stage.codeExpiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [stage]);

  function failureMessage(status: EmailChangeActionStatus, message: string | undefined) {
    if (message) {
      return message;
    }
    switch (status) {
      case 'inUse':
        return t('errors.inUse');
      case 'throttled':
        return t('errors.throttled');
      case 'unauthorized':
        return t('errors.unauthorized');
      default:
        return t('errors.generic');
    }
  }

  /** How long the API will keep refusing another request; a confirmation never says. */
  function resendWaitOf(result: Outcome) {
    return 'retryAfterSeconds' in result ? (result.retryAfterSeconds ?? 0) : 0;
  }

  function reportFailure(result: Outcome) {
    openResendWindow(resendWaitOf(result));
    toast.error(failureMessage(result.status, result.message));
  }

  async function askForCode(form: HTMLFormElement, newEmail: string): Promise<Outcome> {
    return requestEmailChangeAction({
      newEmail,
      currentPassword: readField(new FormData(form), 'currentPassword'),
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const newEmail = readField(formData, 'newEmail').trim();
    setPending(true);

    let result: Outcome;
    try {
      result = confirming
        ? await confirmEmailChangeAction(readField(formData, 'code'))
        : await askForCode(form, newEmail);
    } catch (error) {
      // Issue #1035: a stale action bundle (409 "Server Action unavailable") can only be
      // fixed by reloading; do that once instead of toasting a generic error the user
      // would retry into the same 409.
      if (recoverFromStaleServerAction(error)) {
        return;
      }
      result = { success: false, status: 'error' };
    } finally {
      setPending(false);
    }

    if (result.success && result.status === 'confirmed') {
      toast.success(t('confirmed', { email: result.emailMasked ?? '' }));
      form.reset();
      setStage({ kind: 'idle' });
      clearResendWindow();
      setCodeExpired(false);
      if (session?.user && confirming) {
        await update({ user: { ...session.user, email: stage.newEmail, emailVerified: true } });
      }
      return;
    }

    if (result.success) {
      const seconds = 'expiresInSeconds' in result ? result.expiresInSeconds : undefined;
      setStage({
        kind: 'confirming',
        newEmail,
        emailMasked: result.emailMasked ?? '',
        minutes: minutesLive(seconds),
        // Unknown life, no deadline: the API's answer is the only thing left to go by.
        codeExpiresAt: seconds ? Date.now() + seconds * 1000 : null,
      });
      setCodeExpired(false);
      openResendWindow(resendWaitOf(result));
      return;
    }

    reportFailure(result);
    // The address is gone, or this session can no longer act: nothing is left
    // to confirm.
    if (confirming && (result.status === 'inUse' || result.status === 'unauthorized')) {
      form.reset();
      setStage({ kind: 'idle' });
      setCodeExpired(false);
    }
  }

  async function handleResend(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    const form = event.currentTarget.form;
    if (!form || !confirming) {
      return;
    }
    setPending(true);
    try {
      const result = await askForCode(form, stage.newEmail);
      if (result.success) {
        openResendWindow(resendWaitOf(result));
        return;
      }
      reportFailure(result);
    } catch (error) {
      if (recoverFromStaleServerAction(error)) {
        return;
      }
      toast.error(t('errors.generic'));
    } finally {
      setPending(false);
    }
  }

  function cancel() {
    setStage({ kind: 'idle' });
    clearResendWindow();
    setCodeExpired(false);
  }

  return (
    <Card data-testid="email-card">
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent>
        {currentEmail ? (
          <p className="mb-4 text-sm" data-testid="email-card-current">
            {t('current', { email: currentEmail })}
          </p>
        ) : null}
        {confirming ? (
          <p className="mb-4 text-sm" data-testid="email-card-sent">
            {codeExpired
              ? t('expired', { email: stage.emailMasked })
              : t('sent', { email: stage.emailMasked, minutes: stage.minutes })}
          </p>
        ) : null}
        <form onSubmit={(event) => void handleSubmit(event)} noValidate>
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email-card-new" className="text-sm font-medium">{t('newLabel')}</label>
              <Input
                id="email-card-new"
                name="newEmail"
                type="email"
                autoComplete="email"
                required
                disabled={pending || confirming}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="email-card-password" className="text-sm font-medium">{t('passwordLabel')}</label>
              <Input
                id="email-card-password"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
                disabled={pending}
              />
            </div>
            {confirming ? (
              <div className="space-y-2">
                <label htmlFor="email-card-code" className="text-sm font-medium">{t('codeLabel')}</label>
                <Input
                  id="email-card-code"
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  disabled={pending || codeExpired}
                />
              </div>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={pending || (!confirming && resendIn > 0) || codeExpired}>
                {pending ? <Loader2 className="size-4 animate-spin" /> : null}
                {confirming
                  ? t('confirm')
                  : resendIn > 0 ? t('resendIn', { seconds: resendIn }) : t('send')}
              </Button>
              {confirming ? (
                <>
                  <Button type="button" variant="outline" disabled={pending || resendIn > 0} onClick={(event) => void handleResend(event)}>
                    {resendIn > 0 ? t('resendIn', { seconds: resendIn }) : t('resend')}
                  </Button>
                  <Button type="button" variant="outline" disabled={pending} onClick={cancel}>
                    {t('cancel')}
                  </Button>
                </>
              ) : null}
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
