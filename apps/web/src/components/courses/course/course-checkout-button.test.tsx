import '@testing-library/jest-dom/vitest';
import { render as renderView, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CourseCheckoutButton } from './course-checkout-button';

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
  completeCourseCheckout: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('@/lib/courses/actions/enrollment.actions', () => ({
  completeCourseCheckout: mocks.completeCourseCheckout,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/workspace/learning',
  useRouter: () => ({
    push: mocks.push,
    refresh: mocks.refresh,
  }),
}));

describe('CourseCheckoutButton', () => {
  const paidProduct = { id: 'product-1', name: 'Course access', price: 49, currency: 'USD' };
  const freeProduct = { id: 'free-product', name: 'Free access', price: 0, currency: 'USD' };

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.completeCourseCheckout.mockResolvedValue({
      success: true,
      message: 'Checkout complete. Your course access is active.',
      learningUrl: '/learn/courses/paid-course/content',
    });
  });

  it('sends a priced course to the marketplace checkout and takes no payment itself', async () => {
    const user = userEvent.setup();

    render(<CourseCheckoutButton courseSlug="paid-course" products={[paidProduct]} />);

    await user.click(screen.getByRole('button', { name: /buy for \$49/i }));
    expect(screen.getByRole('dialog', { name: /get this course/i })).toBeInTheDocument();
    expect(screen.getByText(/payment happens in the marketplace checkout/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /continue to checkout/i }));

    expect(mocks.completeCourseCheckout).not.toHaveBeenCalled();
    expect(mocks.push).toHaveBeenCalledWith('/marketplace/product-1');
  });

  it('opens the classroom for a priced course once the learner has purchased it', async () => {
    const user = userEvent.setup();

    render(<CourseCheckoutButton courseSlug="paid-course" products={[paidProduct]} />);

    await user.click(screen.getByRole('button', { name: /buy for \$49/i }));
    await user.click(screen.getByRole('button', { name: /i already purchased this/i }));

    expect(mocks.completeCourseCheckout).toHaveBeenCalledWith('paid-course', 'product-1');
    expect(mocks.refresh).not.toHaveBeenCalled();
    expect(mocks.push).toHaveBeenCalledWith('/learn/courses/paid-course/content');
  });

  it('asks a learner without a completed purchase to try again, and keeps the checkout in reach', async () => {
    const user = userEvent.setup();
    mocks.completeCourseCheckout.mockResolvedValue({
      success: false,
      status: 'paymentRequired',
      message: 'No completed purchase was found for this course yet. If you have just paid, wait a moment and try again.',
    });

    render(<CourseCheckoutButton courseSlug="paid-course" products={[paidProduct]} />);

    await user.click(screen.getByRole('button', { name: /buy for \$49/i }));
    await user.click(screen.getByRole('button', { name: /i already purchased this/i }));

    expect(screen.getByText(/no completed purchase found/i)).toBeInTheDocument();
    expect(screen.getByText(/no completed purchase was found for this course yet\. if you have just paid/i)).toBeInTheDocument();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /continue to checkout/i })).toBeInTheDocument();
  });

  it('enrolls a free course on the spot', async () => {
    const user = userEvent.setup();
    mocks.completeCourseCheckout.mockResolvedValue({
      success: true,
      message: 'Checkout complete. Your course access is active.',
      learningUrl: '/learn/courses/free-course/content',
    });

    render(<CourseCheckoutButton courseSlug="free-course" products={[freeProduct]} />);

    await user.click(screen.getByRole('button', { name: /enroll for free/i }));
    expect(screen.getByRole('dialog', { name: /complete enrollment/i })).toBeInTheDocument();
    expect(screen.getByText(/this course is free\. your classroom opens as soon as you confirm/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /enroll and enter classroom/i }));

    expect(mocks.completeCourseCheckout).toHaveBeenCalledWith('free-course', 'free-product');
    expect(mocks.push).toHaveBeenCalledWith('/learn/courses/free-course/content');
  });

  it('lets a learner pick a product before the checkout', async () => {
    const user = userEvent.setup();

    render(
      <CourseCheckoutButton
        courseSlug="bundle-course"
        products={[paidProduct, { id: 'bundle-product', name: 'Program bundle', price: 149, currency: 'USD' }]}
      />,
    );

    await user.click(screen.getByRole('button', { name: /buy for \$49/i }));
    await user.click(screen.getByText(/program bundle/i));
    await user.click(screen.getByRole('button', { name: /continue to checkout/i }));

    expect(mocks.completeCourseCheckout).not.toHaveBeenCalled();
    expect(mocks.push).toHaveBeenCalledWith('/marketplace/bundle-product');
  });
});
