import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  headers: vi.fn(),
  redirect: vi.fn((href: string) => {
    throw new Error(`redirect:${href}`);
  }),
}));

vi.mock('@/auth', () => ({ auth: mocks.auth }));
vi.mock('next/headers', () => ({ headers: mocks.headers }));
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }));
vi.mock('next-intl/server', () => ({
  getTranslations: async () => ({ rich: (key: string) => key }),
}));
vi.mock('@/components/brand/game-guild-logo', () => ({
  GameGuildLogo: () => <div data-testid="game-guild-logo" />,
}));

import Layout from './layout';

function gameguildPath(value: string | null) {
  mocks.headers.mockResolvedValue(
    new Headers(value ? { 'x-gameguild-path': value } : {}),
  );
}

describe('(auth) layout authenticated redirect (issue #864)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue(null);
    gameguildPath(null);
  });

  afterEach(cleanup);

  it('renders children for unauthenticated visitors', async () => {
    const ui = await Layout({
      children: <div data-testid="auth-page">form</div>,
      params: Promise.resolve({ locale: 'en-US' }),
    } as never);
    render(ui);

    expect(screen.getByTestId('auth-page')).toBeInTheDocument();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it('redirects authenticated users to the callbackUrl query the guard attached', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/sign-in?callbackUrl=/workspace/settings/security');

    await expect(
      Layout({
        children: <div />,
        params: Promise.resolve({ locale: 'en-US' }),
      } as never),
    ).rejects.toThrow('redirect:/en-US/workspace/settings/security');
  });

  it.each([
    ['/pt-BR/feed', '/pt-BR/feed'],
    ['/pt-BR/blogs/author/post#comments', '/pt-BR/blogs/author/post#comments'],
    ['/pt-BR/sign-in', '/pt-BR/feed'],
  ])('applies the locale once for %s and avoids auth loops', async (target, expected) => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/sign-up?redirectTo=' + encodeURIComponent(target));
    await expect(Layout({ children: <div />, params: Promise.resolve({ locale: 'pt-BR' }) } as never))
      .rejects.toThrow('redirect:' + expected);
  });

  it('honors redirectTo in the forwarded query', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/sign-in?redirectTo=%2Flearn');

    await expect(
      Layout({
        children: <div />,
        params: Promise.resolve({ locale: 'en-US' }),
      } as never),
    ).rejects.toThrow('redirect:/en-US/learn');
  });

  it('falls back to /feed when the forwarded request has no callback query', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/sign-in');

    await expect(
      Layout({
        children: <div />,
        params: Promise.resolve({ locale: 'en-US' }),
      } as never),
    ).rejects.toThrow('redirect:/en-US/feed');
  });

  it('keeps an authenticated user on /sign-in/2fa so one-time recovery codes stay visible', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/sign-in/2fa?redirectTo=%2Ffeed');

    const ui = await Layout({
      children: <div data-testid="mfa-completion">codes</div>,
      params: Promise.resolve({ locale: 'en-US' }),
    } as never);
    render(ui);

    expect(screen.getByTestId('mfa-completion')).toBeInTheDocument();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it('keeps an authenticated user on /verify so a fresh sign-up can verify its email (#1298 J1)', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/verify?email=member%40example.com&new=1');

    const ui = await Layout({
      children: <div data-testid="email-verification">check your inbox</div>,
      params: Promise.resolve({ locale: 'en-US' }),
    } as never);
    render(ui);

    expect(screen.getByTestId('email-verification')).toBeInTheDocument();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it('keeps an authenticated owner on /auth/mfa-recovery so they can cancel a recovery (#1298 J2)', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });

    for (const path of ['/auth/mfa-recovery', '/auth/mfa-recovery?token=request-token']) {
      gameguildPath(path);

      const ui = await Layout({
        children: <div data-testid="mfa-recovery-page">recover your account</div>,
        params: Promise.resolve({ locale: 'en-US' }),
      } as never);
      const { unmount } = render(ui);

      expect(screen.getByTestId('mfa-recovery-page')).toBeInTheDocument();
      expect(mocks.redirect).not.toHaveBeenCalled();
      unmount();
    }
  });

  it('scopes the recovery exemption to the path itself, not to its name in a query', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/sign-in?callbackUrl=%2Fauth%2Fmfa-recovery');

    await expect(
      Layout({
        children: <div>sign in</div>,
        params: Promise.resolve({ locale: 'en-US' }),
      } as never),
    ).rejects.toThrow('redirect:/en-US/auth/mfa-recovery');
  });

  it('scopes that exemption to the /verify path itself, not to its name in a query', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/sign-in?callbackUrl=/verify');

    await expect(
      Layout({
        children: <div />,
        params: Promise.resolve({ locale: 'en-US' }),
      } as never),
    ).rejects.toThrow('redirect:/en-US/verify');
  });

  it('falls back to the locale feed when no path was forwarded', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath(null);

    await expect(
      Layout({
        children: <div />,
        params: Promise.resolve({ locale: 'en-US' }),
      } as never),
    ).rejects.toThrow('redirect:/en-US/feed');
  });

  it('rejects non-relative callback targets and falls back safely', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/sign-in?callbackUrl=//evil.example/phishing');

    await expect(
      Layout({
        children: <div />,
        params: Promise.resolve({ locale: 'en-US' }),
      } as never),
    ).rejects.toThrow('redirect:/en-US/feed');
  });

  it('never bounces authenticated users back onto an auth page (loop guard)', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1' } });
    gameguildPath('/sign-in?callbackUrl=/sign-in');

    await expect(
      Layout({
        children: <div />,
        params: Promise.resolve({ locale: 'en-US' }),
      } as never),
    ).rejects.toThrow('redirect:/en-US/feed');
  });
});
