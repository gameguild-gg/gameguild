import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  setCommunityEventSeriesStatus: vi.fn(),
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

vi.mock('@/lib/community-events/actions', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/community-events/actions')>();
  return {
    ...actual,
    setCommunityEventSeriesStatus: mocks.setCommunityEventSeriesStatus,
  };
});

import { SeriesControls } from './series-controls';

describe('SeriesControls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('publishes a draft series', async () => {
    mocks.setCommunityEventSeriesStatus.mockResolvedValue({ success: true, data: undefined });

    render(<SeriesControls seriesId="s1" status="Draft" />);
    fireEvent.click(screen.getByRole('button', { name: 'series.publish' }));

    await waitFor(() => {
      expect(mocks.setCommunityEventSeriesStatus).toHaveBeenCalledWith({
        seriesId: 's1',
        status: 'Published',
      });
    });
    expect(mocks.toastSuccess).toHaveBeenCalledWith('series.toastPublished');
  });

  it('pauses and concludes a published series and renders nothing once concluded', async () => {
    mocks.setCommunityEventSeriesStatus.mockResolvedValue({ success: true, data: undefined });

    const { rerender, container } = render(<SeriesControls seriesId="s1" status="Published" />);
    fireEvent.click(screen.getByRole('button', { name: 'series.pause' }));
    await waitFor(() => {
      expect(mocks.setCommunityEventSeriesStatus).toHaveBeenCalledWith({
        seriesId: 's1',
        status: 'Paused',
      });
    });

    rerender(<SeriesControls seriesId="s1" status="Paused" />);
    fireEvent.click(screen.getByRole('button', { name: 'series.resume' }));
    await waitFor(() => {
      expect(mocks.setCommunityEventSeriesStatus).toHaveBeenCalledWith({
        seriesId: 's1',
        status: 'Published',
      });
    });

    rerender(<SeriesControls seriesId="s1" status="Concluded" />);
    expect(container.firstChild).toBeNull();
  });
});
