import { fireEvent, render, screen } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next-intl/server', () => ({
  getLocale: async () => 'en-US',
  getTranslations: async () => {
    const { createTranslator } = await import('next-intl');
    const { default: messages } = await import('@/i18n/messages/en-US.json');
    return createTranslator({ locale: 'en-US', messages, namespace: 'home' });
  },
}));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => '/',
}));

import { ConsentBanner } from '@/components/app/consent-banner';
import { CookiePreferences } from '@/components/app/footer-preferences';
import { PublicWebsiteFooter } from '@/components/app/app-shell';
import PoliciesPage from './[locale]/(public)/policies/page';
import SitemapPage from './[locale]/(public)/sitemap/page';

const appRoot = __dirname;

const footerRoutes = [
  { href: '/#projects', page: '[locale]/(public)/page.tsx' },
  { href: '/faq', page: '[locale]/(public)/faq/page.tsx' },
  { href: '/blogs', page: '[locale]/(public)/blogs/page.tsx' },
  { href: '/jobs', page: '[locale]/(public)/jobs/page.tsx' },
  { href: '/testing-lab', page: '[locale]/(public)/testing-lab/page.tsx' },
  { href: '/contact?topic=support', page: '[locale]/(public)/contact/page.tsx' },
  { href: '/policies', page: '[locale]/(public)/policies/page.tsx' },
  { href: '/#events', page: '[locale]/(public)/page.tsx' },
  { href: '/sitemap', page: '[locale]/(public)/sitemap/page.tsx' },
  { href: '/#guides', page: '[locale]/(public)/page.tsx' },
  { href: '/courses', page: '[locale]/(public)/courses/page.tsx' },
  { href: '/about', page: '[locale]/(public)/about/page.tsx' },
  { href: '/contact', page: '[locale]/(public)/contact/page.tsx' },
  { href: '/legal/licenses', page: '[locale]/(legal)/legal/licenses/page.tsx' },
  { href: '/terms-of-service', page: '[locale]/(legal)/terms-of-service/page.tsx' },
] as const;

describe('PublicWebsiteFooter routes', () => {
  it('reopens granular consent choices when optional tracking is configured', async () => {
    render(
      <>
        <CookiePreferences label="Cookie preferences" hasTracking className="" necessary="Off" close="Close" />
        <ConsentBanner serverAnalyticsConsent={false} />
      </>,
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Cookie preferences' }));
    expect(await screen.findByRole('dialog', { name: 'Cookie consent' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Marketing' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Analytics' })).not.toBeChecked();
  });
  it('links only to app routes that exist in the app router', async () => {
    render(await PublicWebsiteFooter());

    for (const route of footerRoutes) {
      const links = screen.getAllByRole('link').filter((link) => link.getAttribute('href') === route.href);
      expect(links.length, `Expected footer link for ${route.href}`).toBeGreaterThan(0);
      expect(fs.existsSync(path.join(appRoot, route.page)), `Expected route file for ${route.href}`).toBe(true);
    }

    expect(screen.queryByRole('heading', { name: 'Legal' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Cookies' })).toBeNull();
    expect(screen.queryByTestId('footer-cta')).toBeNull();
    expect(screen.getByText('GameGuild')).toBeInTheDocument();
    expect(screen.getByText(/open-source community/i)).toBeInTheDocument();
    const groups = screen.getByRole('navigation', { name: 'Footer' }).querySelectorAll('ul');
    expect(Array.from(groups, (group) => group.children.length)).toEqual([4, 4, 4]);
    expect(Array.from(groups[0]!.querySelectorAll('a'), (link) => link.textContent)).toEqual(['Projects', 'Courses', 'Guides', 'Community events']);
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('button', { name: 'Report a problem' })).toHaveAttribute('aria-haspopup', 'dialog');
    const report = document.querySelector<HTMLDialogElement>('dialog[aria-label="Report a problem"]');
    expect(report?.querySelector('a[href$="/security/policy"]')).toHaveAttribute('href', 'https://github.com/gameguild-gg/gameguild/security/policy');
    expect(report?.querySelector('a[href*="bug_report.yml"]')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Status' })).toHaveAttribute('href', 'https://status.gameguild.gg/');
    expect(screen.getByRole('button', { name: /Language.*English/ })).toHaveAttribute('aria-haspopup', 'menu');
    expect(screen.getByRole('button', { name: 'Cookie preferences' })).toBeInTheDocument();
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(new Set(links).size).toEqual(links.length);
    expect(links).not.toContain('/projects');
    expect(links).not.toContain('/launch-pad');
    expect(screen.getByRole('link', { name: 'Discord' })).toHaveAttribute('href', 'https://discord.gg/9CdJeQ2XKB');
    expect(screen.getByRole('link', { name: 'Twitter' })).toHaveAttribute('href', 'https://twitter.com/gameguild_gg');
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/gameguild-gg/gameguild');
    expect(screen.getByRole('link', { name: 'YouTube' })).toHaveAttribute('href', 'https://youtube.com/@gameguild');
    const copyright = screen.getByText('© 2026 GameGuild. All rights reserved.');
    for (const name of ['Policies', 'Terms', 'Licenses', 'Sitemap']) expect(copyright.parentElement).toContainElement(screen.getByRole('link', { name }));
    expect(links).not.toContain('/ethics');
    expect(screen.getByRole('heading', { name: 'Contact & support' })).toBeInTheDocument();

    expect(copyright).toBeInTheDocument();
    expect(copyright.parentElement?.firstElementChild).toBe(copyright);
  });

  it('keeps the code of ethics one click away from Policies', async () => {
    render(await PoliciesPage());
    expect(screen.getByRole('link', { name: 'Core values & code of ethics' })).toHaveAttribute('href', '/ethics');
  });

  it('keeps the full directory accessible from the sitemap', async () => {
    render(await SitemapPage());
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(links).toEqual(
      expect.arrayContaining([
        '/blogs',
        '/community',
        '/jobs',
        '/testing-lab',
        '/contact?topic=support',
        '/about/roadmap',
        '/about/contributors',
        '/#events',
        '/community/events',
        '/ethics',
        '/sitemap.xml',
      ]),
    );
  });

  it('keeps the mobile footer groups independently expandable', async () => {
    render(await PublicWebsiteFooter());
    const trigger = screen.getByRole('button', { name: 'Explore' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(trigger.getAttribute('aria-controls')!)).toHaveTextContent('Projects');
    expect(screen.getByRole('button', { name: 'Community' })).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('marks the active language in the shared footer dropdown', async () => {
    render(await PublicWebsiteFooter());
    fireEvent.click(screen.getByRole('button', { name: /Language.*English/ }));
    expect(await screen.findByRole('menuitemradio', { name: 'English' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('menuitemradio', { name: 'Português' })).toHaveAttribute('aria-checked', 'false');
  });
});
