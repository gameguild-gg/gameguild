import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  EmailCodeVerifyPanel,
  minutesLive,
  secondsUntil,
} from './email-code-verify-panel';

describe('EmailCodeVerifyPanel (#1380 §D.2)', () => {
  it('computes non-negative countdown seconds and rounded minutes', () => {
    expect(secondsUntil(10_500, 10_000)).toBe(1);
    expect(secondsUntil(9_000, 10_000)).toBe(0);
    expect(minutesLive(600)).toBe(10);
    expect(minutesLive(undefined)).toBe(0);
    expect(minutesLive(0)).toBe(0);
  });

  it('renders controlled input, status, error alert, cooldown, and cancel affordance', () => {
    const onValueChange = vi.fn();
    const onResend = vi.fn();
    const onCancel = vi.fn();

    render(
      <EmailCodeVerifyPanel
        inputId="panel-code"
        codeLabel="Email verification code"
        value="123"
        onValueChange={onValueChange}
        statusMessage="Code sent to a***@example.com."
        statusTestId="panel-status"
        errorMessage="Invalid code."
        pending={false}
        resendIn={45}
        submitLabel="Verify"
        resendLabel="Resend"
        resendInLabel="Resend in 45s"
        onResend={onResend}
        cancelLabel="Cancel"
        onCancel={onCancel}
      />,
    );

    expect(screen.getByTestId('panel-status')).toHaveTextContent('Code sent to a***@example.com.');
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid code.');

    const input = screen.getByLabelText('Email verification code');
    expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    expect(input).toHaveAttribute('inputmode', 'numeric');
    fireEvent.change(input, { target: { value: '123456' } });
    expect(onValueChange).toHaveBeenCalledWith('123456');

    expect(screen.getByRole('button', { name: 'Resend in 45s' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables input and submit while keeping resend active when the code expires', () => {
    const onResend = vi.fn();

    render(
      <EmailCodeVerifyPanel
        inputId="expired-code"
        codeLabel="Code"
        statusMessage="The code expired."
        codeExpired
        pending={false}
        resendIn={0}
        submitLabel="Confirm"
        resendLabel="Resend the code"
        resendInLabel="Resend in 0s"
        onResend={onResend}
      />,
    );

    expect(screen.getByLabelText('Code')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    const resend = screen.getByRole('button', { name: 'Resend the code' });
    expect(resend).toBeEnabled();
    fireEvent.click(resend);
    expect(onResend).toHaveBeenCalledTimes(1);
  });
});
