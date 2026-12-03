import '@testing-library/jest-dom/vitest';
import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { saveConsent } from '@/lib/consent/store';
import { MetaPixel, trackMetaPixelEvent, type MetaPixelWindow } from './meta-pixel';

vi.mock('next/script', () => ({
  default: ({ id, src }: { id?: string; src?: string }) => <div data-testid={id} data-src={src} />,
}));

describe('MetaPixel (issue #1223)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    const w = window as MetaPixelWindow;
    delete w.fbq;
    delete w._fbq;
  });

  it('is a complete no-op when pixelId is unset', () => {
    const { container } = render(<MetaPixel />);
    expect(container).toBeEmptyDOMElement();
    expect((window as MetaPixelWindow).fbq).toBeUndefined();
  });

  it('stays unmounted while marketing consent is denied, loads on grant, and revokes on withdrawal', () => {
    saveConsent({ analytics: true, marketing: false });
    const { queryByTestId } = render(<MetaPixel pixelId="1234567890" />);

    expect(queryByTestId('gg-meta-pixel-loader')).toBeNull();
    expect((window as MetaPixelWindow).fbq).toBeUndefined();

    act(() => {
      saveConsent({ analytics: true, marketing: true });
    });

    const script = queryByTestId('gg-meta-pixel-loader');
    expect(script).toBeInTheDocument();
    expect(script).toHaveAttribute('data-src', 'https://connect.facebook.net/en_US/fbevents.js');
    expect((window as MetaPixelWindow).fbq?.queue).toEqual([
      ['consent', 'grant'],
      ['init', '1234567890'],
    ]);

    act(() => {
      saveConsent({ analytics: true, marketing: false });
    });

    expect(queryByTestId('gg-meta-pixel-loader')).toBeNull();
    expect((window as MetaPixelWindow).fbq?.queue).toContainEqual(['consent', 'revoke']);
  });

  it('tracks paired events with shared eventID only when marketing consent is granted', () => {
    const fbq = vi.fn();
    const w = { fbq } as unknown as MetaPixelWindow;

    expect(
      trackMetaPixelEvent({
        w,
        consent: { version: 1, analytics: true, marketing: false, updatedAt: '' },
        eventName: 'Purchase',
        eventId: 'conv:purchase:ord_1',
        value: 25,
        currency: 'USD',
      }),
    ).toBe(false);
    expect(fbq).not.toHaveBeenCalled();

    expect(
      trackMetaPixelEvent({
        w,
        consent: { version: 1, analytics: true, marketing: true, updatedAt: '' },
        eventName: 'Purchase',
        eventId: 'conv:purchase:ord_1',
        value: 25,
        currency: 'usd',
      }),
    ).toBe(true);
    expect(fbq).toHaveBeenCalledWith(
      'track',
      'Purchase',
      { value: 25, currency: 'USD' },
      { eventID: 'conv:purchase:ord_1' },
    );
  });
});
