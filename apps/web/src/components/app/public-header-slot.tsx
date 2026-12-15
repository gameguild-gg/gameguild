'use client';

import type { ReactNode } from 'react';
import { usePathname } from '@/i18n/navigation';

// The signed-out front page owns a masthead with consent-aware tracking.
// Check the client pathname because this layout persists on navigation.
export function PublicHeaderSlot({ children }: { children: ReactNode }) {
  return usePathname() === '/' ? null : children;
}
