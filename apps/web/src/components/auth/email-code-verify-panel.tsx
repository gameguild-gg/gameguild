'use client';

import type { MouseEvent } from 'react';
import { Button } from '@game-guild/ui/components/button';
import { Input } from '@game-guild/ui/components/input';
import { Loader2 } from 'lucide-react';

/** Whole seconds left until a deadline, never negative. */
export function secondsUntil(deadline: number, now: number): number {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

/** A code's life in minutes, rounded for a sentence; zero when the API gave none. */
export function minutesLive(expiresInSeconds: number | undefined): number {
  return expiresInSeconds && expiresInSeconds > 0 ? Math.round(expiresInSeconds / 60) : 0;
}

/**
 * The resend window as one piece of state. Its deadline and countdown stay paired
 * so a timer tick already queued when the window closes cannot write back a stale count.
 */
export type EmailCodeResendWindow = { deadline: number; secondsLeft: number } | null;

export interface EmailCodeVerifyPanelProps {
  inputId: string;
  inputName?: string;
  codeLabel: string;
  codePlaceholder?: string;
  /** Controlled code value (omit for uncontrolled `<form>` FormData submission). */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Status copy describing where the code was sent or that it expired. */
  statusMessage?: string | null;
  statusTestId?: string;
  /** Optional inline failure banner (`role="alert"`). */
  errorMessage?: string | null;
  codeExpired?: boolean;
  pending: boolean;
  resendIn: number;
  submitLabel: string;
  submitType?: 'submit' | 'button';
  submitDisabled?: boolean;
  onSubmitClick?: () => void;
  resendLabel: string;
  resendInLabel: string;
  onResend: (event: MouseEvent<HTMLButtonElement>) => void | Promise<void>;
  cancelLabel?: string;
  onCancel?: () => void;
  inputClassName?: string;
  submitClassName?: string;
}

/**
 * Shared six-digit email code verification panel (#1380 §D.2).
 *
 * Replaces the retired sign-in `EmailCodeFlow` consume stage so both the account
 * email-change card (§D.3) and the authenticated step-up gate (§D.1/§D.2) share
 * one accessible `one-time-code` input, server-authoritative resend cooldown,
 * expiry guard, and inline status/error presentation.
 */
export function EmailCodeVerifyPanel({
  inputId,
  inputName = 'code',
  codeLabel,
  codePlaceholder,
  value,
  onValueChange,
  statusMessage,
  statusTestId,
  errorMessage,
  codeExpired = false,
  pending,
  resendIn,
  submitLabel,
  submitType = 'submit',
  submitDisabled = false,
  onSubmitClick,
  resendLabel,
  resendInLabel,
  onResend,
  cancelLabel,
  onCancel,
  inputClassName,
  submitClassName,
}: EmailCodeVerifyPanelProps) {
  const isControlled = value !== undefined;

  return (
    <div className="space-y-4">
      {statusMessage ? (
        <p className="text-sm [overflow-wrap:anywhere]" role="status" aria-live="polite" data-testid={statusTestId}>
          {statusMessage}
        </p>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      ) : null}

      <div className="space-y-2">
        <label htmlFor={inputId} className="text-sm font-medium">
          {codeLabel}
        </label>
        <Input
          id={inputId}
          name={inputName}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder={codePlaceholder}
          className={inputClassName}
          required
          disabled={pending || codeExpired}
          {...(isControlled
            ? {
                value,
                onChange: (event) => onValueChange?.(event.target.value),
              }
            : {})}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type={submitType}
          className={submitClassName}
          disabled={pending || codeExpired || submitDisabled}
          onClick={submitType === 'button' ? onSubmitClick : undefined}
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {submitLabel}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending || resendIn > 0}
          onClick={(event) => {
            void onResend(event);
          }}
        >
          {resendIn > 0 ? resendInLabel : resendLabel}
        </Button>
        {cancelLabel && onCancel ? (
          <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
            {cancelLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
