import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ access: vi.fn(), queue: vi.fn() }));
vi.mock('@/lib/learning', () => ({ getCourseAccessCapabilities: mocks.access }));
vi.mock('./grading-queue', () => ({ fetchGradingQueue: mocks.queue }));
vi.mock('./speedgrader-workspace', () => ({ SpeedgraderWorkspace: () => null }));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href, ...props }: ComponentProps<'a'> & { href: string }) => <a href={href} {...props}>{children}</a>,
}));
vi.mock('next/navigation', () => ({
  forbidden: () => { throw new Error('Denied route'); },
  notFound: () => { throw new Error('Missing route'); },
}));

const { default: Page } = await import('./page');
const params = Promise.resolve({ locale: 'en-US', assessmentId: 'assessment-1' });

describe('SpeedGrader route boundaries and recovery navigation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.access.mockResolvedValue({ canReviewAsStaff: true });
    mocks.queue.mockResolvedValue({ ok: false, status: 500, message: 'Queue unavailable.' });
  });

  it('returns queue errors to the current workspace submissions route', async () => {
    render(await Page({ params, searchParams: Promise.resolve({ course: 'course-1' }) }));
    expect(screen.getByTestId('speedgrader-error')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to submissions' })).toHaveAttribute(
      'href', '/workspace/learning/courses/course-1/assessments/assessment-1/submissions',
    );
  });

  it('does not read the queue when the course capability denies review', async () => {
    mocks.access.mockResolvedValue({ canReviewAsStaff: false });
    await expect(Page({ params, searchParams: Promise.resolve({ course: 'course-1' }) })).rejects.toThrow('Denied route');
    expect(mocks.queue).not.toHaveBeenCalled();
  });

  it('does not infer a course or read academic data without course context', async () => {
    await expect(Page({ params, searchParams: Promise.resolve({}) })).rejects.toThrow('Missing route');
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.queue).not.toHaveBeenCalled();
  });
});
