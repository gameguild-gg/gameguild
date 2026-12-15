import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/auth', () => ({ getSession: async () => null }));
vi.mock('next-intl/server', () => ({
  getLocale: async () => 'en-US',
  getTranslations: async () => {
    const { createTranslator } = await import('next-intl');
    const { default: messages } = await import('@/i18n/messages/en-US.json');
    return createTranslator({ locale: 'en-US', messages, namespace: 'home' });
  },
}));

vi.mock('@/i18n', () => ({
  Link: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => '/about',
}));

import InstitutionalLayout from './[locale]/(public)/layout';

describe('public website layouts', () => {
  it('wraps public routes with the website header and footer', async () => {
    render(
      await InstitutionalLayout({
        children: (
          <main>
            <h1>About GameGuild</h1>
          </main>
        ),
      } as LayoutProps<'/[locale]'>),
    );

    const banner = screen.getByRole('banner');
    const mainNavigation = within(banner).getByRole('navigation', { name: /main navigation/i });

    expect(within(banner).getByRole('link', { name: /gameguild home/i })).toBeInTheDocument();
    expect(
      within(mainNavigation)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Projects', '/#projects'],
      ['Stories', '/blogs'],
      ['Guides', '/#guides'],
      ['Courses', '/courses'],
      ['Community', '/community'],
    ]);
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /about gameguild/i })).toBeInTheDocument();
  });

  it('keeps every public destination in the compact mobile menu', async () => {
    const user = userEvent.setup();
    render(await InstitutionalLayout({ children: <main>Public content</main> } as LayoutProps<'/[locale]'>));
    await user.click(within(screen.getByRole('banner')).getByRole('button', { name: 'Menu' }));
    expect((await screen.findAllByRole('menuitem')).map((link) => link.getAttribute('href'))).toEqual([
      '/#projects',
      '/blogs',
      '/#guides',
      '/courses',
      '/community',
    ]);
  });
});
