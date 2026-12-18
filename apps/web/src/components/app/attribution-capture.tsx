'use client';

import { subscribeConsent } from '@/lib/consent/store';
import { runAttributionCapture } from '@/lib/analytics/attribution-capture';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Campaign attribution capture mount (issue #1222).
 *
 * Re-evaluates attribution on mount, on every pathname change, and whenever
 * consent changes (so a visitor who grants analytics consent on the landing
 * page still records their first touch). Renders nothing and persists only
 * through `runAttributionCapture`, which does nothing without granted
 * analytics consent and never overwrites protected internal/auth transitions.
 */
export function AttributionCapture() {
  const pathname = usePathname();

  useEffect(() => {
    // `subscribeConsent` invokes the listener immediately with the current
    // state, so each (re)subscription is exactly one capture pass — covering
    // the initial mount, SPA navigations, and consent grants/revocations.
    return subscribeConsent(() => {
      runAttributionCapture({
        url: window.location.href,
        referrer: document.referrer || null,
        currentHost: window.location.hostname,
      });
    });
  }, [pathname]);

  return null;
}
