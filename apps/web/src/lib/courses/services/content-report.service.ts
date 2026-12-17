import { createBrowserApiClient } from '@/lib/api/browser-client';

export interface ContentReport {
  id: string;
  contentType: string;
  contentId: string;
  contentTitle?: string;
  reportType?: string;
  reason: string;
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  createdAt: string;
  userId: string;
}

type ReportPayload = Omit<ContentReport, 'id' | 'status' | 'createdAt' | 'userId'> & {
  userId?: string;
  /** Consumed by the same-origin proxy's Turnstile gate; never forwarded to the backend. */
  turnstileToken?: string | null;
};

interface ContentReportSuccess {
  success: true;
  message: string;
  reportId?: string;
}

interface ContentReportFailure {
  success: false;
  error: string;
}

type ContentReportResult = ContentReportSuccess | ContentReportFailure;

function parseError(error: { message: string; metadata?: Record<string, unknown> }): string {
  const problem = error.metadata?.problem as
    | { error?: unknown; message?: unknown; title?: unknown }
    | undefined;
  for (const candidate of [problem?.error, problem?.message, problem?.title]) {
    if (typeof candidate === 'string' && candidate.length > 0) return candidate;
  }
  return error.message || 'Unable to submit content report.';
}

export async function reportContent(data: ReportPayload): Promise<ContentReportResult> {
  const result = await createBrowserApiClient().request<{ id?: unknown; reportId?: unknown }>({
    method: 'POST',
    path: '/api/courses/content-reports',
    body: {
      contentType: data.contentType,
      contentId: data.contentId,
      contentTitle: data.contentTitle,
      reportType: data.reportType,
      reason: data.reason,
      description: data.description,
      turnstileToken: data.turnstileToken,
    },
  });

  if (!result.ok) {
    return { success: false, error: parseError(result.error) };
  }

  const payload = result.data;
  return {
    success: true,
    message: 'Report submitted for moderation.',
    reportId: typeof payload?.id === 'string' ? payload.id : typeof payload?.reportId === 'string' ? payload.reportId : undefined,
  };
}

export async function getContentReports(contentType: string, contentId: string) {
  const result = await createBrowserApiClient().request<ContentReport[]>({
    method: 'GET',
    path: '/api/courses/content-reports',
    params: { contentType, contentId },
  });

  if (!result.ok) {
    return { data: [] as ContentReport[], error: parseError(result.error) };
  }

  return { data: Array.isArray(result.data) ? result.data : [], error: null };
}

export async function updateReportStatus(reportId: string, status: ContentReport['status']) {
  const result = await createBrowserApiClient().request<unknown>({
    method: 'PATCH',
    path: '/api/courses/content-reports',
    body: { reportId, status },
  });

  if (!result.ok) {
    return { success: false, error: parseError(result.error) };
  }

  return { success: true };
}

export const ContentReportService = {
  reportContent,
  getContentReports,
  updateReportStatus,
  report: reportContent,
  getReports: getContentReports,
  updateStatus: updateReportStatus,
  createReport: reportContent,
};

export const contentReportService = ContentReportService;

export default contentReportService;
