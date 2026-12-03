'use client';

import type { ConsentState } from '@/lib/consent/state';
import { DENIED_CONSENT, subscribeConsent } from '@/lib/consent/store';
import Script from 'next/script';
import { useEffect, useState } from 'react';

type FbqFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  loaded?: boolean;
  version?: string;
};

export interface MetaPixelWindow extends Window {
  fbq?: FbqFunction;
  _fbq?: FbqFunction;
}

export interface MetaPixelProps {
  /**
   * Meta Pixel dataset id (`NEXT_PUBLIC_META_PIXEL_ID`). When unset or blank
   * this component is a complete no-op: renders nothing, never touches
   * `window.fbq`, and injects no scripts (#1223).
   */
  readonly pixelId?: string;
}

const LOADER_SCRIPT_ID = 'gg-meta-pixel-loader';

function ensureFbqStub(w: MetaPixelWindow): FbqFunction {
  if (typeof w.fbq === 'function') {
    return w.fbq;
  }
  const stub: FbqFunction = function (...args: unknown[]) {
    if (stub.callMethod) {
      stub.callMethod(...args);
    } else {
      stub.queue?.push(args);
    }
  };
  stub.queue = [];
  stub.loaded = true;
  stub.version = '2.0';
  w.fbq = stub;
  w._fbq = stub;
  return stub;
}

function removePixelScript(): void {
  document.getElementById(LOADER_SCRIPT_ID)?.remove();
}

/**
 * Consent-gated Meta Pixel loader (#1223).
 *
 * Strictly gated on `marketing` consent (#1206). Never loads `fbevents.js` or
 * initializes a dataset while marketing consent is denied or absent. On
 * revocation, issues `fbq('consent', 'revoke')`, unmounts the loader, and
 * removes the script element (`store.ts` clears `_fbp`/`_fbc` cookies).
 */
export function MetaPixel({ pixelId: rawPixelId }: MetaPixelProps) {
  const pixelId = rawPixelId?.trim() || undefined;
  const [transportReady, setTransportReady] = useState(false);

  useEffect(() => {
    if (!pixelId) return;

    const w = window as MetaPixelWindow;
    let initialized = false;

    return subscribeConsent((state) => {
      const effective = state ?? DENIED_CONSENT;
      if (effective.marketing) {
        const fbq = ensureFbqStub(w);
        fbq('consent', 'grant');
        if (!initialized) {
          initialized = true;
          fbq('init', pixelId);
        }
        setTransportReady(true);
      } else {
        if (typeof w.fbq === 'function') {
          w.fbq('consent', 'revoke');
        }
        setTransportReady(false);
        removePixelScript();
      }
    });
  }, [pixelId]);

  if (!pixelId || !transportReady) {
    return null;
  }

  return (
    <Script
      id={LOADER_SCRIPT_ID}
      src="https://connect.facebook.net/en_US/fbevents.js"
      strategy="afterInteractive"
    />
  );
}

/**
 * Emits a paired browser Meta Pixel event sharing the exact `(eventName, eventId)`
 * tuple with server-side CAPI for Meta deduplication (#1223).
 */
export function trackMetaPixelEvent(input: {
  w: MetaPixelWindow;
  consent: ConsentState | null;
  eventName: string;
  eventId: string;
  value?: number;
  currency?: string;
}): boolean {
  if (input.consent?.marketing !== true) {
    return false;
  }
  if (typeof input.w.fbq !== 'function' || !input.eventId.trim()) {
    return false;
  }

  const params: Record<string, string | number> = {};
  if (typeof input.value === 'number' && Number.isFinite(input.value) && input.value >= 0) {
    params.value = Number(input.value.toFixed(2));
  }
  if (input.currency?.trim()) {
    params.currency = input.currency.trim().toUpperCase();
  }

  input.w.fbq('track', input.eventName, params, { eventID: input.eventId.trim() });
  return true;
}
