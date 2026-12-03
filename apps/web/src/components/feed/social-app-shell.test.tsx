import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const spies = vi.hoisted(() => ({ sidebar: vi.fn(), palette: vi.fn() }));

vi.mock('@/components/app/app-shell-sidebar', () => ({
  AppShellSidebar: (props: unknown) => {
    spies.sidebar(props);
    return <nav aria-label="Community navigation" />;
  },
}));
vi.mock('@/components/console/workspace-command-palette', () => ({
  WorkspaceCommandPalette: (props: unknown) => {
    spies.palette(props);
    return null;
  },
}));
vi.mock('@/components/app/app-shell-header-menu', () => ({
  AppShellHeaderMenu: () => <button type="button">Account</button>,
}));
vi.mock('@/components/app/public-website-nav', () => ({
  PublicDesktopNav: () => <nav aria-label="Main navigation" />,
}));
vi.mock('@game-guild/ui/components/sonner', () => ({ Toaster: () => null }));
vi.mock('@game-guild/ui/components/sidebar', () => ({
  SidebarProvider: ({ children }: { readonly children: React.ReactNode }) => <>{children}</>,
  SidebarInset: ({ children }: { readonly children: React.ReactNode }) => <>{children}</>,
  SidebarTrigger: ({ className }: { readonly className?: string }) => (
    <button type="button" className={className}>
      Toggle Sidebar
    </button>
  ),
}));
vi.mock('@/i18n/navigation', () => ({ usePathname: () => '/feed' }));

import { socialNavigationData } from '@/components/app/social-navigation';
import { SocialAppShell } from './social-app-shell';

const user = { id: 'user-1', name: 'Ada Lovelace', email: 'ada@gameguild.gg' };

describe('community shell navigation', () => {
  afterEach(cleanup);

  it('keeps a sidebar trigger in the header for widths that hide the header navigation', () => {
    render(
      <SocialAppShell user={user}>
        <p>Feed</p>
      </SocialAppShell>,
    );

    const trigger = within(screen.getByRole('banner')).getByRole('button', { name: 'Toggle Sidebar' });
    expect(trigger).toHaveClass('lg:hidden');
  });

  it('gives the sidebar and the command palette the same community navigation', () => {
    render(
      <SocialAppShell user={user}>
        <p>Feed</p>
      </SocialAppShell>,
    );

    expect(spies.sidebar).toHaveBeenCalledWith({ navigation: socialNavigationData });
    expect(spies.palette).toHaveBeenCalledWith({ navigation: socialNavigationData });
  });
});
