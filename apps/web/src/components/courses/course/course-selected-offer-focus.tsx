'use client';

import { useEffect } from 'react';

export function CourseSelectedOfferFocus({ offerId }: { offerId: string }) {
  useEffect(() => {
    if (location.hash !== '#enrollment' && location.hash !== '#' + offerId) return;

    // Wait for the streamed offer and the sticky navigation to take their places.
    const frame = requestAnimationFrame(() => {
      if (document.activeElement !== document.body && document.activeElement?.id !== 'enrollment') return;
      const offer = document.getElementById(offerId);
      if (!offer) return;
      offer.focus({ preventScroll: true });
      offer.scrollIntoView({ block: 'start', behavior: 'instant' });
    });

    return () => cancelAnimationFrame(frame);
  }, [offerId]);

  return null;
}
