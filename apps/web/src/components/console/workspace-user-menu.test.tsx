import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { signOut, push } = vi.hoisted(() => ({ signOut: vi.fn(), push: vi.fn() }));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: React.ComponentProps<'a'> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  useRouter: () => ({ push }),
}));
vi.mock('@game-guild/client/react', () => ({
  useAuth: () => ({ signOut, isLoading: false }),
}));

import { getInitials, WorkspaceUserMenu } from './workspace-user-menu';

const ada = { id: 'user-1', name: 'Ada Lovelace', email: 'ada@gameguild.gg', image: null };

async function openMenu(user = ada) {
  const view = render(<WorkspaceUserMenu user={user} />);
  const trigger = screen.getByRole('button', { name: `Open ${user.name} account menu` });
  fireEvent.click(trigger);
  const menu = await screen.findByRole('menu');
  return { ...view, trigger, menu };
}

const menuDestinations = (menu: HTMLElement) =>
  within(menu)
    .getAllByRole('menuitem')
    .map((item) => [item.textContent, item.getAttribute('href')]);

describe('WorkspaceUserMenu', () => {
  beforeEach(() => {
    signOut.mockResolvedValue(undefined);
  });
  afterEach(cleanup);

  it('is the single account menu: workspace, settings and sign out in that order', async () => {
    const { menu } = await openMenu();

    expect(menuDestinations(menu)).toEqual([
      ['My Workspace', '/workspace'],
      ['Account settings', '/workspace/settings/account'],
      ['Sign out', null],
    ]);
  });

  it('identifies the member on the trigger without repeating it inside the menu', async () => {
    const { trigger, menu } = await openMenu();

    expect(trigger).toHaveTextContent('Ada Lovelace');
    expect(trigger).toHaveTextContent('ada@gameguild.gg');
    expect(within(menu).queryByText('Ada Lovelace')).not.toBeInTheDocument();
  });

  it('signs out and only then moves to the sign-in page', async () => {
    let resolveSignOut: () => void = () => undefined;
    signOut.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveSignOut = resolve;
        }),
    );
    const { menu } = await openMenu();

    fireEvent.click(within(menu).getByRole('menuitem', { name: 'Sign out' }));

    expect(signOut).toHaveBeenCalledWith({ redirect: false });
    expect(push).not.toHaveBeenCalled();
    resolveSignOut();
    await waitFor(() => expect(push).toHaveBeenCalledWith('/sign-in'));
  });

  it('hides an empty email line instead of showing a blank row', () => {
    render(<WorkspaceUserMenu user={{ ...ada, email: '' }} />);

    const trigger = screen.getByRole('button', { name: 'Open Ada Lovelace account menu' });
    expect(trigger).toHaveTextContent('Ada Lovelace');
  });

  it('derives the same initials wherever the member is shown', () => {
    expect(getInitials('Ada Lovelace', 'ada@gameguild.gg')).toBe('AL');
    expect(getInitials('Ada Byron King', 'ada@gameguild.gg')).toBe('AK');
    expect(getInitials('Alice', 'alice@example.com')).toBe('A');
    expect(getInitials('   ', 'alice@example.com')).toBe('A');
    expect(getInitials('', '')).toBe('GG');
  });
});
