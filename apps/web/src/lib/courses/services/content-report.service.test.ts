import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ContentReportService } from './content-report.service';

describe('ContentReportService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('submits content reports through the Next moderation route', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'report-1',
          status: 'pending',
          createdAt: '2026-06-12T00:00:00.000Z',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );

    const result = await ContentReportService.createReport({
      contentType: 'lesson',
      contentId: 'asset-reference-id',
      contentTitle: 'Movement lesson',
      reportType: 'misinformation',
      reason: 'misinformation',
      description: 'The instructions are misleading.',
      userId: 'current-user',
    });

    expect(result).toEqual({
      success: true,
      message: 'Report submitted for moderation.',
      reportId: 'report-1',
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(url)).toBe('/api/courses/content-reports');
    expect(init.method).toBe('POST');
    expect(new Headers(init.headers).get('content-type')).toBe('application/json');
    expect(JSON.parse(init.body as string)).toEqual({
        contentType: 'lesson',
        contentId: 'asset-reference-id',
        contentTitle: 'Movement lesson',
        reportType: 'misinformation',
        reason: 'misinformation',
        description: 'The instructions are misleading.',
      });
  });

  it('returns backend errors instead of reporting fake success', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'Content cannot be reported.' }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      }),
    );

    const result = await ContentReportService.reportContent({
      contentType: 'lesson',
      contentId: 'course-content-id',
      reason: 'technical',
      userId: 'current-user',
    });

    expect(result).toEqual({
      success: false,
      error: 'Content cannot be reported.',
    });
  });
});
