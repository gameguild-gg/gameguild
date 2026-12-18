import '@testing-library/jest-dom/vitest';
import { render as renderView, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CourseSelfEnrollButton } from './course-self-enroll-button';

import { NextIntlClientProvider } from 'next-intl';
import messages from '@/i18n/messages/en-US.json';

function render(child: React.ReactNode) {
  return renderView(
    <NextIntlClientProvider locale="en-US" messages={messages}>
      {child}
    </NextIntlClientProvider>,
  );
}

const mocks = vi.hoisted(() => ({
  enrollInFreeCourse: vi.fn(),
  trackConversion: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('@/lib/courses/actions/enrollment.actions', () => ({
  enrollInFreeCourse: mocks.enrollInFreeCourse,
}));

vi.mock('@/lib/analytics/track-conversion', () => ({
  trackVerifiedConversion: mocks.trackConversion,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/workspace/learning',
  useRouter: () => ({
    push: mocks.push,
    refresh: mocks.refresh,
  }),
}));

describe('CourseSelfEnrollButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.enrollInFreeCourse.mockResolvedValue({
      success: true,
      message: 'Enrollment complete. You can continue in the learning app now.',
      enrollmentId: 'enrollment-1',
      learningUrl: '/learn/courses/ai4games/content',
    });
  });

  it('leaves the enrollment state and opens the learning workspace after success', async () => {
    const user = userEvent.setup();

    render(<CourseSelfEnrollButton courseSlug="ai4games" />);

    await user.click(screen.getByRole('button', { name: 'Enroll now' }));

    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith('/learn/courses/ai4games/content');
    });

    // Verified conversion (#1222): exactly one course_enrollment with the
    // authoritative enrollment id after the confirmed enrollment.
    expect(mocks.trackConversion).toHaveBeenCalledTimes(1);
    expect(mocks.trackConversion).toHaveBeenCalledWith({
      milestone: 'course_enrollment',
      status: 'completed',
      authoritativeId: 'enrollment-1',
    });

    expect(mocks.refresh).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Enroll now' })).toBeEnabled();
    });
  });

  it('does not track a conversion when the backend returns no enrollment id', async () => {
    mocks.enrollInFreeCourse.mockResolvedValue({
      success: true,
      message: 'Enrollment complete. You can continue in the learning app now.',
      learningUrl: '/learn/courses/ai4games/content',
    });
    const user = userEvent.setup();

    render(<CourseSelfEnrollButton courseSlug="ai4games" />);
    await user.click(screen.getByRole('button', { name: 'Enroll now' }));

    await waitFor(() => expect(mocks.push).toHaveBeenCalled());
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });

  it('recovers from a failed enrollment without leaving the button pending', async () => {
    mocks.enrollInFreeCourse.mockResolvedValue({
      success: false,
      message: 'Enrollment is temporarily unavailable.',
    });
    const user = userEvent.setup();

    render(<CourseSelfEnrollButton courseSlug="ai4games" />);
    await user.click(screen.getByRole('button', { name: 'Enroll now' }));

    expect(await screen.findByText('Enrollment is temporarily unavailable.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enroll now' })).toBeEnabled();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });
});
