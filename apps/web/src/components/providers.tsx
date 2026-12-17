'use client';

import { CurrencyProvider } from '@/components/currency/currency-provider';
import { StoreProvider } from '@/store/StoreProvider';
import { SessionProvider } from '@game-guild/client/react';
import { TooltipProvider } from '@game-guild/ui/components/tooltip';
import { ThemeProvider } from 'next-themes';

export function Providers({
  children,
  initialCurrency,
}: {
  children: React.ReactNode;
  /** Display currency the signed-in visitor saved, null when they never chose one. */
  initialCurrency?: string | null;
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <SessionProvider refetchInterval={600}>
        <StoreProvider>
          <TooltipProvider>
            {/* Currency display state (issue #412 spec E): one provider per app so every
                price display updates without a reload. */}
            <CurrencyProvider initialCurrency={initialCurrency}>{children}</CurrencyProvider>
          </TooltipProvider>
        </StoreProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}
