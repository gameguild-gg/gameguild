import '@testing-library/jest-dom/vitest';
import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveConsent } from '@/lib/consent/store';

const mocks = vi.hoisted(() => ({
  runAttributionCapture: vi.fn(),
  pathname: '/',
}));

vi.mock('@/lib/analytics/attribution-capture', () => ({
  runAttributionCapture: mocks.runAttributionCapture,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname,
}));

import { AttributionCapture } from './attribution-capture';

describe('AttributionCapture (issue #1222)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.sessionStorage.clear();
    mocks.pathname = '/';
  });

  it('renders nothing and captures once on mount', () => {
    const { container } = render(<AttributionCapture />);

    expect(container).toBeEmptyDOMElement();
    expect(mocks.runAttributionCapture).toHaveBeenCalledTimes(1);
    expect(mocks.runAttributionCapture).toHaveBeenCalledWith({
      url: window.location.href,
      referrer: null,
      currentHost: window.location.hostname,
    });
  });

  it('captures again on every pathname change', () => {
    const { rerender } = render(<AttributionCapture />);
    expect(mocks.runAttributionCapture).toHaveBeenCalledTimes(1);

    mocks.pathname = '/marketplace';
    rerender(<AttributionCapture />);

    expect(mocks.runAttributionCapture).toHaveBeenCalledTimes(2);
    expect(mocks.runAttributionCapture).toHaveBeenLastCalledWith({
      url: window.location.href,
      referrer: null,
      currentHost: window.location.hostname,
    });
  });

  it('re-captures when consent changes mid-session', () => {
    render(<AttributionCapture />);
    expect(mocks.runAttributionCapture).toHaveBeenCalledTimes(1);

    saveConsent({ analytics: true, marketing: false });

    // Same-page consent grant re-evaluates attribution without a navigation.
    expect(mocks.runAttributionCapture).toHaveBeenCalledTimes(2);
  });
});
