'use client';

import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Announcement({ label, children }: { label: string; children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="mx-auto max-w-guild px-5 pt-3 sm:px-6 lg:px-8 lg:pt-5">
      <div className="flex items-center rounded-xl border border-guild-accent/20 bg-linear-to-r from-[#312438] via-[#211f2a] to-[#1b1a1f] pr-1 sm:pr-3">
        {children}
        <button
          aria-label={label}
          type="button"
          onClick={() => {
            document.getElementById('featured-story-title')?.focus({ preventScroll: true });
            setHidden(true);
          }}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-zinc-300 hover:text-white focus-visible:outline-guild-accent"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
