import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  createCommunityEventSeries: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock('sonner', () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}));

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({
    push: mocks.push,
    refresh: mocks.refresh,
  }),
}));

vi.mock('@/lib/community-events/actions', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/community-events/actions')>();
  return {
    ...actual,
    createCommunityEventSeries: mocks.createCommunityEventSeries,
  };
});

import { NewSeriesForm } from './new-series-form';

describe('NewSeriesForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('opens on demand and submits a draft weekly series', async () => {
    mocks.createCommunityEventSeries.mockResolvedValue({ success: true, data: { id: 's-new' } });

    render(<NewSeriesForm />);
    fireEvent.click(screen.getByRole('button', { name: 'newSeries.openButton' }));

    fireEvent.change(screen.getByLabelText('newSeries.titleLabel'), {
      target: { value: 'Friday Choice Cast' },
    });
    fireEvent.change(screen.getByLabelText('newSeries.weekdayLabel'), {
      target: { value: 'Friday' },
    });
    fireEvent.change(screen.getByLabelText('newSeries.firstDateLabel'), {
      target: { value: '2026-12-11' },
    });
    fireEvent.change(screen.getByLabelText('newSeries.localTimeLabel'), {
      target: { value: '19:00' },
    });
    fireEvent.change(screen.getByLabelText('newSeries.timeZoneLabel'), {
      target: { value: 'UTC' },
    });
    fireEvent.change(screen.getByLabelText('newSeries.durationLabel'), {
      target: { value: '90' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'newSeries.createButton' }));

    await waitFor(() => {
      expect(mocks.createCommunityEventSeries).toHaveBeenCalledWith({
        title: 'Friday Choice Cast',
        description: '',
        weekday: 'Friday',
        firstDate: '2026-12-11',
        localTime: '19:00',
        timeZoneId: 'UTC',
        durationMinutes: 90,
      });
    });
    expect(mocks.toastSuccess).toHaveBeenCalledWith('newSeries.createdToast');
    expect(mocks.push).toHaveBeenCalledWith('/community/events?series=s-new');
    expect(mocks.refresh).toHaveBeenCalled();
  });
});
