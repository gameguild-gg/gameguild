import '@testing-library/jest-dom/vitest';
import * as React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sidebarState = vi.hoisted(() => ({ setOpenMobile: vi.fn(), pathname: '/feed' }));

vi.mock('@/i18n/navigation', () => ({
  Link: 'a',
  usePathname: () => sidebarState.pathname,
}));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('@/components/console/tenant-switcher', () => ({ TenantSwitcher: () => null }));
vi.mock('@/components/console/workspace-sidebar', () => ({
  flattenWorkspaceNavigationItems: () => [],
}));
vi.mock('@/components/ui/github-issue-modal', () => ({
  GitHubIssueModal: ({ isOpen }: { isOpen: boolean }) =>
    isOpen ? <div role="dialog">Bug report options</div> : null,
}));
vi.mock('@game-guild/ui/components/sidebar', () => {
  const Wrapper = ({ children, ...props }: React.ComponentProps<'div'>) => <div {...props}>{children}</div>;
  const Footer = ({ children }: { children: React.ReactNode }) => <footer>{children}</footer>;
  const Menu = ({ children }: { children: React.ReactNode }) => <ul>{children}</ul>;
  const Item = ({ children }: { children: React.ReactNode }) => <li>{children}</li>;
  // The real button marks the current page with `data-active`; keep that observable.
  const Button = ({
    render,
    tooltip,
    isActive,
    ...props
  }: React.ComponentProps<'button'> & { render?: React.ReactElement; tooltip?: string; isActive?: boolean }) => {
    void tooltip;
    const domProps = { ...props, 'data-active': isActive ? 'true' : undefined };
    return render ? React.cloneElement(render, domProps, props.children) : <button {...domProps} />;
  };

  return {
    Sidebar: Wrapper,
    SidebarContent: Wrapper,
    SidebarFooter: Footer,
    SidebarGroup: Wrapper,
    SidebarGroupContent: Wrapper,
    SidebarGroupLabel: Wrapper,
    SidebarHeader: Wrapper,
    SidebarMenu: Menu,
    SidebarMenuButton: Button,
    SidebarMenuItem: Item,
    SidebarMenuSub: Menu,
    SidebarMenuSubButton: Button,
    SidebarMenuSubItem: Item,
    SidebarRail: () => null,
    SidebarSeparator: () => <hr />,
    SidebarTrigger: () => null,
    useSidebar: () => ({ setOpenMobile: sidebarState.setOpenMobile }),
  };
});

import { BookOpen, Home } from 'lucide-react';
import { websiteNavigationGroup } from './website-navigation';
import { AppShellSidebar } from './app-shell-sidebar';

describe('AppShellSidebar utility footer', () => {
  afterEach(() => {
    cleanup();
  });

  it('keeps only the bug-report action', async () => {
    const user = userEvent.setup();
    render(<AppShellSidebar navigation={[]} />);

    expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Search' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Help and community' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Contact support' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Report a bug' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Bug report options');
  });
});

describe('AppShellSidebar navigation', () => {
  beforeEach(() => {
    sidebarState.pathname = '/feed';
  });
  afterEach(() => {
    cleanup();
  });

  it('closes the mobile sheet once one of its links is followed (#1239)', async () => {
    const user = userEvent.setup();
    render(
      <AppShellSidebar navigation={[{ label: '', items: [{ title: 'Home', url: '/feed', icon: Home }] }]} />,
    );

    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(sidebarState.setOpenMobile).toHaveBeenCalledWith(false);

    // A control that does not navigate leaves the sheet open.
    sidebarState.setOpenMobile.mockClear();
    await user.click(screen.getByRole('button', { name: 'Report a bug' }));
    expect(sidebarState.setOpenMobile).not.toHaveBeenCalled();
  });

  const workspaceAndWebsite = [
    { label: 'Workspace', items: [{ title: 'Courses', url: '/workspace/learning/courses', icon: BookOpen }] },
    websiteNavigationGroup,
  ];

  /** The sidebar lists a workspace and a website `Courses`; tell them apart by destination. */
  function linkTo(href: string) {
    const matches = screen.getAllByRole('link').filter((link) => link.getAttribute('href') === href);
    expect(matches).toHaveLength(1);
    return matches[0];
  }

  it('does not take a Website page for the current one on an app route with the same tail (#1239)', () => {
    sidebarState.pathname = '/workspace/learning/courses';
    render(<AppShellSidebar navigation={workspaceAndWebsite} />);

    expect(linkTo('/workspace/learning/courses')).toHaveAttribute('data-active', 'true');
    expect(linkTo('/courses')).not.toHaveAttribute('data-active');
    expect(linkTo('/about')).not.toHaveAttribute('data-active');
  });

  it('marks a Website page as current only on that exact path', () => {
    sidebarState.pathname = '/community/blog';
    const blog = render(<AppShellSidebar navigation={workspaceAndWebsite} />);
    expect(linkTo('/community')).not.toHaveAttribute('data-active');

    blog.unmount();
    sidebarState.pathname = '/community';
    render(<AppShellSidebar navigation={workspaceAndWebsite} />);
    expect(linkTo('/community')).toHaveAttribute('data-active', 'true');
    expect(linkTo('/workspace/learning/courses')).not.toHaveAttribute('data-active');
  });
});
