'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@game-guild/ui/components/alert-dialog';
import { Button } from '@game-guild/ui/components/button';
import { Input } from '@game-guild/ui/components/input';
import {
  createStepUpChallengeAction,
  sendStepUpEmailCodeAction,
  verifyStepUpChallengeAction,
} from '@/lib/auth/step-up-actions';
import type {
  StepUpChallengeRequirement,
  StepUpMethod,
} from '@/lib/auth/step-up-binding';
import { recoverFromStaleServerAction } from '@/lib/auth/server-action-errors';
import {
  EmailCodeVerifyPanel,
  minutesLive,
  secondsUntil,
  type EmailCodeResendWindow,
} from './email-code-verify-panel';
import { KeyRound, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';

export interface StepUpGateProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requirement: StepUpChallengeRequirement | null;
  title?: string;
  description?: string;
  onVerified: (receipt: string) => void | Promise<void>;
}

interface EmailSendState {
  emailMasked: string;
  minutes: number;
  codeExpiresAt: number | null;
}

function defaultMethodFor(methods: StepUpMethod[]): StepUpMethod | null {
  if (methods.includes('Email')) {
    return 'Email';
  }
  return methods[0] ?? null;
}

function requirementKey(requirement: StepUpChallengeRequirement): string {
  return [
    requirement.binding.operationType,
    requirement.binding.targetReference,
    requirement.binding.payloadHash,
    requirement.availableMethods.join(','),
  ].join('|');
}

/**
 * Shared step-up verification gate for sensitive settings actions (#1380 §D.2).
 *
 * Opens an operation-bound challenge (`POST /v1/auth/step-up/challenges`), lets
 * the user verify with any enrolled interactive factor (`Email` via the shared
 * `EmailCodeVerifyPanel`, `Totp`, or `BackupCode`), and passes the resulting
 * single-use receipt back to the caller.
 */
export function StepUpGate({
  open,
  onOpenChange,
  requirement,
  title,
  description,
  onVerified,
}: StepUpGateProps) {
  const t = useTranslations('settings.stepUp');

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent data-testid="step-up-gate">
        <AlertDialogHeader>
          <AlertDialogTitle>{title ?? t('title')}</AlertDialogTitle>
          <AlertDialogDescription>
            {description ?? requirement?.reason ?? t('description')}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {open && requirement ? (
          <StepUpGateBody
            key={requirementKey(requirement)}
            requirement={requirement}
            onClose={() => onOpenChange(false)}
            onVerified={onVerified}
          />
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  );
}

function StepUpGateBody({
  requirement,
  onClose,
  onVerified,
}: {
  requirement: StepUpChallengeRequirement;
  onClose: () => void;
  onVerified: (receipt: string) => void | Promise<void>;
}) {
  const t = useTranslations('settings.stepUp');
  const offeredMethods = requirement.availableMethods;
  const binding = requirement.binding;

  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [creating, setCreating] = useState<boolean>(() => offeredMethods.length > 0);
  const [pending, setPending] = useState(false);
  const [method, setMethod] = useState<StepUpMethod | null>(() => defaultMethodFor(offeredMethods));
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [emailState, setEmailState] = useState<EmailSendState | null>(null);
  const [resend, setResend] = useState<EmailCodeResendWindow>(null);
  const [codeExpired, setCodeExpired] = useState(false);

  const resendDeadline = resend?.deadline ?? null;
  const resendIn = resend?.secondsLeft ?? 0;

  const openResendWindow = useCallback((seconds: number | undefined) => {
    if (!seconds || seconds <= 0) {
      return;
    }
    setResend({ secondsLeft: seconds, deadline: Date.now() + seconds * 1000 });
  }, []);

  const startChallenge = useCallback(async () => {
    setCreating(true);
    setError(null);
    // A rejected server action (e.g. a stale action bundle) must not strand the
    // gate in its "preparing" state; recover the way sibling components do.
    let result: Awaited<ReturnType<typeof createStepUpChallengeAction>>;
    try {
      result = await createStepUpChallengeAction({
        operationType: binding.operationType,
        targetReference: binding.targetReference,
        payloadHash: binding.payloadHash,
      });
    } catch (error) {
      if (recoverFromStaleServerAction(error)) return;
      setCreating(false);
      setError(t('errors.challengeFailed'));
      return;
    }
    setCreating(false);
    if (!result.success) {
      setError(result.message || '__challengeFailed__');
      return;
    }
    setChallengeId(result.challengeId);
  }, [binding.operationType, binding.targetReference, binding.payloadHash, t]);

  useEffect(() => {
    if (offeredMethods.length === 0) {
      return;
    }

    let cancelled = false;
    void createStepUpChallengeAction({
      operationType: binding.operationType,
      targetReference: binding.targetReference,
      payloadHash: binding.payloadHash,
    }).then(
      (result) => {
        if (cancelled) {
          return;
        }
        setCreating(false);
        if (!result.success) {
          setError(result.message || '__challengeFailed__');
          return;
        }
        setChallengeId(result.challengeId);
      },
      (error: unknown) => {
        if (cancelled) {
          return;
        }
        if (recoverFromStaleServerAction(error)) return;
        setCreating(false);
        setError(t('errors.challengeFailed'));
      },
    );

    return () => {
      cancelled = true;
    };
  }, [binding.operationType, binding.targetReference, binding.payloadHash, offeredMethods.length, t]);

  useEffect(() => {
    if (resendDeadline === null) {
      return;
    }
    const tick = () =>
      setResend((current) =>
        current ? { ...current, secondsLeft: secondsUntil(current.deadline, Date.now()) } : null,
      );
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [resendDeadline]);

  useEffect(() => {
    if (!emailState?.codeExpiresAt) {
      return;
    }
    const expire = () => {
      setCodeExpired(true);
      setResend(null);
    };
    const timer = window.setTimeout(expire, Math.max(0, emailState.codeExpiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [emailState]);

  async function handleSendEmailCode() {
    if (!challengeId) {
      return;
    }
    setPending(true);
    setError(null);
    const result = await sendStepUpEmailCodeAction(challengeId);
    setPending(false);

    if (!result.success) {
      openResendWindow(result.retryAfterSeconds);
      setError(result.message || t('errors.sendCodeFailed'));
      return;
    }

    setEmailState({
      emailMasked: result.emailMasked,
      minutes: minutesLive(result.expiresInSeconds),
      codeExpiresAt: result.expiresInSeconds ? Date.now() + result.expiresInSeconds * 1000 : null,
    });
    setCodeExpired(false);
    openResendWindow(result.retryAfterSeconds);
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challengeId || !method || !code.trim()) {
      return;
    }

    setPending(true);
    setError(null);
    try {
      const result = await verifyStepUpChallengeAction({
        challengeId,
        method,
        evidence: code.trim(),
      });

      if (!result.success) {
        setError(result.message || t('errors.verifyFailed'));
        return;
      }

      setCode('');
      await onVerified(result.receipt);
    } finally {
      setPending(false);
    }
  }

  function selectMethod(next: StepUpMethod) {
    setMethod(next);
    setCode('');
    setError(null);
  }

  const displayError = error === '__challengeFailed__' ? t('errors.challengeFailed') : error;

  const emailStatusMessage = emailState
    ? codeExpired
      ? t('email.expired', { email: emailState.emailMasked })
      : t('email.sent', { email: emailState.emailMasked, minutes: emailState.minutes })
    : null;

  if (offeredMethods.length === 0) {
    return (
      <div className="space-y-4">
        <p role="alert" className="text-sm text-destructive">
          {t('noMethods')}
        </p>
        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            {t('cancel')}
          </Button>
        </div>
      </div>
    );
  }

  if (creating) {
    return (
      <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground" role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        <span>{t('preparing')}</span>
      </div>
    );
  }

  if (!challengeId) {
    return (
      <div className="space-y-4">
        {displayError ? (
          <p role="alert" className="text-sm text-destructive">
            {displayError}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button type="button" onClick={() => { void startChallenge(); }}>
            {t('retry')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {offeredMethods.length > 1 ? (
        <div
          className="flex flex-wrap gap-2"
          role="radiogroup"
          aria-label={t('methodLabel')}
        >
          {offeredMethods.map((option) => {
            const selected = method === option;
            return (
              <Button
                key={option}
                type="button"
                size="sm"
                role="radio"
                aria-checked={selected}
                variant={selected ? 'default' : 'outline'}
                disabled={pending}
                onClick={() => selectMethod(option)}
              >
                {option === 'Email' ? (
                  <Mail className="size-3.5" aria-hidden />
                ) : option === 'Totp' ? (
                  <ShieldCheck className="size-3.5" aria-hidden />
                ) : (
                  <KeyRound className="size-3.5" aria-hidden />
                )}
                {t(`methods.${option}`)}
              </Button>
            );
          })}
        </div>
      ) : null}

      {method === 'Email' ? (
        emailState ? (
          <form onSubmit={(event) => { void handleVerify(event); }} noValidate>
            <EmailCodeVerifyPanel
              inputId="step-up-email-code"
              codeLabel={t('email.codeLabel')}
              codePlaceholder={t('email.codePlaceholder')}
              value={code}
              onValueChange={setCode}
              statusMessage={emailStatusMessage}
              statusTestId="step-up-email-sent"
              errorMessage={displayError}
              codeExpired={codeExpired}
              pending={pending}
              resendIn={resendIn}
              submitLabel={t('verify')}
              submitDisabled={!code.trim()}
              resendLabel={t('email.resend')}
              resendInLabel={t('email.resendIn', { seconds: resendIn })}
              onResend={() => handleSendEmailCode()}
              cancelLabel={t('cancel')}
              onCancel={onClose}
            />
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{t('email.prompt')}</p>
            {displayError ? (
              <p role="alert" className="text-sm text-destructive">
                {displayError}
              </p>
            ) : null}
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" disabled={pending} onClick={onClose}>
                {t('cancel')}
              </Button>
              <Button
                type="button"
                disabled={pending || resendIn > 0}
                onClick={() => { void handleSendEmailCode(); }}
              >
                {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                {resendIn > 0 ? t('email.resendIn', { seconds: resendIn }) : t('email.send')}
              </Button>
            </div>
          </div>
        )
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => { void handleVerify(event); }}
          noValidate
        >
          {displayError ? (
            <p role="alert" className="text-sm text-destructive">
              {displayError}
            </p>
          ) : null}
          <div className="space-y-2">
            <label htmlFor="step-up-factor-code" className="text-sm font-medium">
              {method === 'BackupCode' ? t('backupCode.codeLabel') : t('totp.codeLabel')}
            </label>
            <Input
              id="step-up-factor-code"
              name="code"
              inputMode={method === 'BackupCode' ? 'text' : 'numeric'}
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              disabled={pending}
              required
            />
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={pending} onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={pending || !code.trim()}>
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {t('verify')}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
