'use client';

import { useRef, type ComponentProps, type MouseEvent } from 'react';
import { Menu } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '@game-guild/ui/components/dropdown-menu';
import { Link } from '@/i18n/navigation';

function anchorHeading(event: MouseEvent<HTMLElement>) {
  const link = event.currentTarget;
  if (!(link instanceof HTMLAnchorElement) || !link.hash || link.pathname !== window.location.pathname) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  return document.getElementById(link.hash.slice(1))?.querySelector('h2') ?? null;
}

export function MastheadLink(props: ComponentProps<typeof Link>) {
  return <Link {...props} onClick={(event) => anchorHeading(event)?.focus({ preventScroll: true })} />;
}

export function MastheadMore({ label, items }: { label: string; items: readonly (readonly [string, string, string])[] }) {
  // Let Escape return to the trigger. An in-page selection should instead
  // continue the tab order at its destination when the popup unmounts.
  const destination = useRef<HTMLElement | null>(null);
  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open) destination.current = null;
      }}
    >
      <DropdownMenuTrigger
        aria-label={label}
        className="grid size-11 cursor-pointer place-items-center rounded-lg hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-guild-accent lg:hidden"
      >
        <Menu aria-hidden="true" className="size-6" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" finalFocus={() => destination.current ?? true} className="min-w-44 border-white/15 bg-guild-panel p-1 text-white">
        <DropdownMenuGroup>
          {items.map(([href, title, placement]) => (
            <DropdownMenuItem
              key={href}
              onClick={(event) => {
                destination.current = anchorHeading(event);
              }}
              className="min-h-11 px-3 text-base focus:bg-white/10 focus:text-guild-accent"
              render={<Link href={href} data-home-placement={placement} />}
            >
              {title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
