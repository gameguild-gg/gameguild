import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ResetPasswordForm } from '@/components/reset-password-form';
import { renderAccountForm } from '@/test/render-account-form';

describe('ResetPasswordForm', () => {
  it('offers a localized replacement link when the reset token is missing', () => {
    renderAccountForm(<ResetPasswordForm token="" onReset={vi.fn()} />, 'pt-BR');

    expect(screen.getByRole('heading', { name: 'Este link de redefinição não funcionou' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Solicitar novo link' })).toHaveAttribute('href', '/pt-BR/forgot-password');
    expect(screen.queryByLabelText('Nova senha')).not.toBeInTheDocument();
  });

  it('links the mismatch to the confirmation field and focuses it before submitting', async () => {
    const onReset = vi.fn();
    const { user } = renderAccountForm(<ResetPasswordForm token="reset-fixture" onReset={onReset} />);

    await user.type(screen.getByLabelText('New password'), 'LocalOnly!234');
    const confirmation = screen.getByLabelText('Confirm password');
    await user.type(confirmation, 'mismatch');
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(confirmation).toHaveFocus();
    expect(confirmation).toHaveAccessibleDescription('Passwords do not match.');
    expect(onReset).not.toHaveBeenCalled();
  });

  it.each([
    { success: true as const, data: undefined, heading: 'Senha atualizada', link: '/pt-BR/sign-in?method=password&redirectTo=%2Fpt-BR%2Fworkspace%2Finvitations' },
    { success: false as const, error: 'Invalid or expired reset token', heading: 'Este link de redefinição não funcionou', link: '/pt-BR/forgot-password' },
  ])('focuses the localized outcome after submission', async ({ heading, link, ...reply }) => {
    const onReset = vi.fn().mockResolvedValue(reply);
    const { user } = renderAccountForm(<ResetPasswordForm token="reset-fixture" onReset={onReset} />, 'pt-BR');

    await user.type(screen.getByLabelText('Nova senha'), 'LocalOnly!234');
    await user.type(screen.getByLabelText('Confirmar senha'), 'LocalOnly!234');
    await user.click(screen.getByRole('button', { name: 'Atualizar senha' }));

    expect(onReset).toHaveBeenCalledWith('reset-fixture', 'LocalOnly!234', 'LocalOnly!234', null);
    expect(await screen.findByRole('heading', { name: heading })).toHaveFocus();
    expect(screen.getByRole('link', { name: reply.success ? 'Continuar para entrar' : 'Solicitar novo link' })).toHaveAttribute('href', link);
  });
});
