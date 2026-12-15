import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ConsentWindow } from '@/lib/consent/consent-mode';
import { CONSENT_STORAGE_KEY, DENIED_CONSENT } from '@/lib/consent/state';
import { clearTrackingIdentifiers } from '@/lib/consent/store';
import { trackHomeClick, trackHomeSignup, trackHomeView } from './home-journey';

const w = window as ConsentWindow;
const consent = () => localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ ...DENIED_CONSENT, analytics: true }));
const steps = () =>
  (w.dataLayer as Record<string, unknown>[] | undefined)
    ?.filter((frame) => frame.event === 'home_journey')
    .map((frame) => [frame.home_step, frame.home_placement]) ?? [];

describe('guest homepage journey', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    sessionStorage.clear();
    delete w.dataLayer;
  });

  it('does not store or emit anything until consent, or after revocation', () => {
    trackHomeView();
    trackHomeClick('invitation', true);
    expect(sessionStorage.length).toBe(0);
    expect(steps()).toEqual([]);
    consent();
    trackHomeView();
    localStorage.clear();
    clearTrackingIdentifiers();
    expect(sessionStorage.getItem('gg:home-journey')).toBeNull();
    trackHomeClick('invitation', true);
    expect(steps()).toEqual([['view', 'home']]);
  });

  it.each([
    ['feature', false],
    ['invitation', true],
  ] as const)('attributes %s once, only with a verified completion', (placement, join) => {
    consent();
    const verified = vi.fn(() => true);
    trackHomeView();
    trackHomeView();
    trackHomeClick(placement, join);
    trackHomeSignup('membership', verified);
    expect(verified).not.toHaveBeenCalled();
    trackHomeSignup('signup_start');
    trackHomeSignup('signup_start');
    trackHomeSignup('membership', () => false);
    expect(steps()).toHaveLength(3);
    trackHomeSignup('membership', verified);
    trackHomeSignup('membership', verified);
    expect(verified).toHaveBeenCalledTimes(1);
    expect(steps()).toEqual([
      ['view', 'home'],
      [join ? 'join_click' : 'content_click', placement],
      ['signup_start', placement],
      ['membership', placement],
    ]);
  });

  it('rejects unknown and expired placements and ignores unrelated registrations', () => {
    vi.useFakeTimers();
    consent();
    const verified = vi.fn(() => true);
    trackHomeView();
    trackHomeClick('/blogs/private/slug', true);
    trackHomeSignup('signup_start');
    trackHomeSignup('membership', verified);
    trackHomeClick('course', false);
    vi.advanceTimersByTime(31 * 60 * 1000);
    trackHomeSignup('signup_start');
    trackHomeSignup('membership', verified);
    expect(verified).not.toHaveBeenCalled();
    expect(steps()).toEqual([
      ['view', 'home'],
      ['content_click', 'course'],
    ]);
  });
});
