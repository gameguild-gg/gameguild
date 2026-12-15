'use client';

import { Menu } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '@game-guild/ui/components/dropdown-menu';
import { Link } from '@/i18n/navigation';

export function MastheadMore({ label, items }: { label: string; items: readonly (readonly [string, string, string])[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className="grid size-11 cursor-pointer place-items-center rounded-lg hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-guild-accent lg:hidden"
      >
        <Menu aria-hidden="true" className="size-6" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44 border-white/15 bg-guild-panel p-1 text-white">
        <DropdownMenuGroup>
          {items.map(([href, title, placement]) => (
            <DropdownMenuItem
              key={href}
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
