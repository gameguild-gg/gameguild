import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  submitLaunchPadApplication: vi.fn(),
  trackConversion: vi.fn(),
}));

vi.mock('@/lib/launch-pad/actions', () => ({
  submitLaunchPadApplication: mocks.submitLaunchPadApplication,
}));

vi.mock('@/lib/analytics/track-conversion', () => ({
  trackVerifiedConversion: mocks.trackConversion,
}));

import { LaunchPadApplicationForm } from './launch-pad-application-form';

const versions = [
  { id: 'version-1', projectId: 'project-1', projectTitle: 'Asterion', versionNumber: '1.0.0', status: 'published' },
  { id: 'version-2', projectId: 'project-2', projectTitle: 'Wayfinder', versionNumber: '2.0.0', status: 'testing' },
];

describe('LaunchPadApplicationForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.submitLaunchPadApplication.mockResolvedValue({
      success: true,
      data: { id: 'application-1', eventId: 'event-1', projectId: 'project-2', projectVersionId: 'version-2', submittedByUserId: 'user-1', status: 'submitted', submittedAt: '2026-01-01T00:00:00.000Z' },
    });
  });

  it('preselects the Project carried from its Distribution workspace', () => {
    render(<LaunchPadApplicationForm eventId="event-1" initialProjectId="project-2" versions={versions} />);

    expect(screen.getByRole('combobox', { name: /project version/i })).toHaveValue('version-2');
    expect(mocks.submitLaunchPadApplication).not.toHaveBeenCalled();
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });

  it('tracks one verified application_submitted conversion with the authoritative id', async () => {
    render(<LaunchPadApplicationForm eventId="event-1" initialProjectId="project-2" versions={versions} />);

    fireEvent.submit(screen.getByRole('button', { name: 'Submit Project application' }).closest('form')!);

    await waitFor(() => expect(mocks.submitLaunchPadApplication).toHaveBeenCalledTimes(1));
    const formData = mocks.submitLaunchPadApplication.mock.calls[0][0] as FormData;
    expect(formData.get('eventId')).toBe('event-1');
    expect(formData.get('projectId')).toBe('project-2');
    expect(mocks.trackConversion).toHaveBeenCalledTimes(1);
    expect(mocks.trackConversion).toHaveBeenCalledWith({
      milestone: 'application_submitted',
      status: 'completed',
      authoritativeId: 'application-1',
    });
  });

  it('does not track a conversion when the backend rejects the application', async () => {
    mocks.submitLaunchPadApplication.mockResolvedValue({ success: false, error: 'Application window closed.' });
    render(<LaunchPadApplicationForm eventId="event-1" versions={versions} />);

    fireEvent.submit(screen.getByRole('button', { name: 'Submit Project application' }).closest('form')!);

    await waitFor(() => expect(mocks.submitLaunchPadApplication).toHaveBeenCalledTimes(1));
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });

  it('does not track a conversion when the confirmation carries no application id', async () => {
    mocks.submitLaunchPadApplication.mockResolvedValue({ success: true, data: {} });
    render(<LaunchPadApplicationForm eventId="event-1" versions={versions} />);

    fireEvent.submit(screen.getByRole('button', { name: 'Submit Project application' }).closest('form')!);

    await waitFor(() => expect(mocks.submitLaunchPadApplication).toHaveBeenCalledTimes(1));
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });
});
