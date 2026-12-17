import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { submitContentCreatorApplicationAction } from './actions';
import type { ContentCreatorApplicationInput } from './validation';

const baseInput: ContentCreatorApplicationInput = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  focusArea: 'Game programming',
  motivation: 'I love teaching shaders and want to help indie developers level up.',
  courseOutline: 'Week 1: render pipeline basics. Week 2: first vertex shader.',
  courseTitle: 'Shader Basics',
  courseAudience: 'Intermediate Unity developers new to shaders',
  creatorHandle: 'shaderwizard',
  bio: 'Graphics programmer with eight years of experience across indie and AAA teams.',
  preferredFormats: ['Written courses'],
  pagePath: '/content-creators/apply',
};

function okResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200 });
}

describe('submitContentCreatorApplicationAction (issue #1222 conversion id)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('surfaces the authoritative proposal id returned by the backend', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse({ id: 'proposal-1', status: 'Received' })));

    const result = await submitContentCreatorApplicationAction(baseInput);

    expect(result).toEqual({
      success: true,
      message: 'Application received! Our team will review it and reach out with next steps.',
      applicationId: 'proposal-1',
    });
  });

  it('still succeeds when the confirmation carries no usable id', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockResolvedValueOnce(okResponse({ status: 'Received' }));
    expect((await submitContentCreatorApplicationAction(baseInput)).success).toBe(true);

    fetchMock.mockResolvedValueOnce(new Response('not json', { status: 200 }));
    const result = await submitContentCreatorApplicationAction(baseInput);
    expect(result.success).toBe(true);
    expect((result as { applicationId?: string }).applicationId).toBeUndefined();
  });

  it('fails with the backend problem detail and never surfaces an id', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: 'Rejected.' }), { status: 422 })));

    expect(await submitContentCreatorApplicationAction(baseInput)).toEqual({
      success: false,
      error: 'Rejected.',
    });
  });

  it('validates wizard steps before any request is made', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const result = await submitContentCreatorApplicationAction({ ...baseInput, name: '  ' });

    expect(result).toEqual({ success: false, error: 'Your name is required.' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
