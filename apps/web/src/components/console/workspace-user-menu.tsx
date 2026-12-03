'use client';

import { Link, useRouter } from '@/i18n/navigation';
import { useAuth } from '@game-guild/client/react';
import { Avatar, AvatarFallback, AvatarImage } from '@game-guild/ui/components/avatar';
import { Button } from '@game-guild/ui/components/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@game-guild/ui/components/dropdown-menu';
import { BriefcaseBusiness, ChevronsUpDown, LogOut, Settings } from 'lucide-react';
import * as React from 'react';

export interface WorkspaceUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

/** Avatar initials for a member, identical in every shell (#1239). */
export function getInitials(name: string, email: string) {
  const localPart = email.split('@')[0]?.trim() ?? '';
  const parts = (name.trim() || localPart).split(/\s+/).filter(Boolean);

  if (parts.length === 0) return 'GG';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * The one account menu of the website. The public, community and workspace
 * shells all render it, so a member meets the same controls wherever they are
 * (#1239).
 */
export function WorkspaceUserMenu({ user }: { user: WorkspaceUser }) {
  const router = useRouter();
  const { signOut, isLoading } = useAuth();
  const [isSigningOut, setIsSigningOut] = React.useState(false);
  const disabled = isLoading || isSigningOut;

  const handleSignOut = React.useCallback(async () => {
    if (disabled) return;

    setIsSigningOut(true);

    try {
      await signOut({ redirect: false });
      router.push('/sign-in');
    } finally {
      setIsSigningOut(false);
    }
  }, [disabled, router, signOut]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost"
            className="h-11 max-w-72 justify-start gap-2 rounded-lg px-2 text-left text-foreground hover:bg-accent"
            aria-label={`Open ${user.name} account menu`}
          />
        }
      >
        <Avatar size="sm">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-primary text-xs font-bold text-primary-foreground">
            {getInitials(user.name, user.email)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden min-w-0 flex-1 sm:block">
          <span className="block truncate text-sm font-semibold leading-tight">{user.name}</span>
          {user.email ? (
            <span className="block truncate text-xs leading-tight text-muted-foreground">{user.email}</span>
          ) : null}
        </span>
        <ChevronsUpDown className="hidden size-4 shrink-0 text-muted-foreground sm:block" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem render={<Link href="/workspace" />}>
          <BriefcaseBusiness className="size-4" />
          My Workspace
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/workspace/settings/account" />}>
          <Settings className="size-4" />
          Account settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={disabled}
          onClick={(event) => {
            event.preventDefault();
            void handleSignOut();
          }}
        >
          <LogOut className="size-4" />
          {disabled ? 'Signing out...' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
