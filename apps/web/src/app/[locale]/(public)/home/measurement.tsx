'use client';

import { useEffect } from 'react';
import { trackHomeClick, trackHomeView } from '@/lib/analytics/home-journey';
import { subscribeConsent } from '@/lib/consent/store';

export function HomeMeasurement() {
  useEffect(() => {
    const unsubscribe = subscribeConsent(trackHomeView);
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element) || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest<HTMLAnchorElement>('a[data-home-placement]');
      if (link) trackHomeClick(link.dataset.homePlacement, link.pathname.endsWith('/sign-up'));
    }
    document.addEventListener('click', onClick, true);
    return () => {
      unsubscribe();
      document.removeEventListener('click', onClick, true);
    };
  }, []);
  return null;
}
