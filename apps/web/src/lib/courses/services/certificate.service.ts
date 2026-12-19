import { createBrowserApiClient } from '@/lib/api/browser-client';

export interface CertificateStatus {
  eligible: boolean;
  generated: boolean;
  url: string | null;
  certificateId?: string;
  certificateNumber?: string;
  templateId?: string;
  enrollmentId?: string;
  userId?: string;
}

export interface CertificateGenerationOptions {
  templateId?: string | null;
  enrollmentId?: string | null;
}

export interface CertificateGenerationResult {
  success: boolean;
  certificateId?: string;
  certificateUrl: string | null;
  error?: string;
}

export interface CertificateCompletionResult {
  showCertificateNotification: boolean;
  eligibility: {
    eligible?: boolean;
    reason?: string;
    courseId?: string;
    courseTitle?: string;
    completedAt?: Date;
    finalGrade?: number;
    templateId?: string;
    enrollmentId?: string;
    userId?: string;
    certificateId?: string;
    certificateNumber?: string;
    certificateUrl?: string | null;
  };
}

const CERTIFICATE_CONTEXT_ERROR = 'Certificate generation requires a completed enrollment and active certificate template.';

function parseError(error: { message: string; metadata?: Record<string, unknown> }): string {
  const problem = error.metadata?.problem as
    | { error?: unknown; message?: unknown; title?: unknown; detail?: unknown }
    | undefined;
  for (const candidate of [problem?.error, problem?.message, problem?.title, problem?.detail]) {
    if (typeof candidate === 'string' && candidate.length > 0) return candidate;
  }
  return error.message || 'Certificate request failed.';
}

function buildCertificateUrl(certificateNumber: unknown, certificateId: unknown): string | null {
  if (typeof certificateNumber === 'string' && certificateNumber.length > 0) {
    return `/certificates/${certificateNumber}`;
  }

  if (typeof certificateId === 'string' && certificateId.length > 0) {
    return `/certificates/${certificateId}`;
  }

  return null;
}

export async function generateCertificate(
  courseId: string,
  userId: string,
  options: CertificateGenerationOptions = {},
): Promise<CertificateGenerationResult> {
  const learnerId = userId.trim();
  const templateId = options.templateId?.trim();
  const enrollmentId = options.enrollmentId?.trim();

  if (!learnerId || !templateId || !enrollmentId) {
    return {
      success: false,
      error: CERTIFICATE_CONTEXT_ERROR,
      certificateUrl: null,
    };
  }

  const result = await createBrowserApiClient().request<{
    id?: unknown;
    certificateNumber?: unknown;
  }>({
    method: 'POST',
    path: '/api/courses/certificates',
    body: { courseId, userId: learnerId, templateId, enrollmentId },
  });

  if (!result.ok) {
    return {
      success: false,
      error: parseError(result.error),
      certificateUrl: null,
    };
  }

  const data = result.data;
  const certificateId = typeof data?.id === 'string' ? data.id : undefined;

  return {
    success: true,
    certificateId,
    certificateUrl: buildCertificateUrl(data?.certificateNumber, certificateId),
  };
}

export async function getCertificateById(certificateId: string) {
  const result = await createBrowserApiClient().request<{
    id?: string;
    certificateNumber?: string;
  }>({
    method: 'GET',
    path: '/api/courses/certificates',
    params: { mode: 'certificate', certificateId },
  });

  if (!result.ok) {
    return { data: null, error: parseError(result.error) };
  }

  return { data: result.data, error: null };
}

export async function verifyCertificate(certificateNumber: string) {
  const result = await createBrowserApiClient().request<{
    isValid?: boolean;
    valid?: boolean;
  }>({
    method: 'GET',
    path: '/api/courses/certificates',
    params: { mode: 'verify', certificateNumber },
  });

  if (!result.ok) {
    return { valid: false, error: parseError(result.error) };
  }

  const data = result.data;
  return { valid: Boolean(data?.isValid ?? data?.valid), data };
}

export async function downloadCertificate(certificateId: string) {
  const certificate = await getCertificateById(certificateId);
  if (certificate.error || !certificate.data) {
    return { url: null, error: certificate.error ?? 'Certificate not found.' };
  }

  return {
    url: buildCertificateUrl(certificate.data.certificateNumber, certificate.data.id),
    error: null,
  };
}

export async function getCertificateStatus(courseId: string): Promise<CertificateStatus> {
  const result = await createBrowserApiClient().request<{
    eligible?: unknown;
    generated?: unknown;
    url?: unknown;
    certificateId?: unknown;
    certificateNumber?: unknown;
    templateId?: unknown;
    enrollmentId?: unknown;
    userId?: unknown;
  }>({
    method: 'GET',
    path: '/api/courses/certificates',
    params: { mode: 'status', courseId },
  });

  if (!result.ok) {
    return { eligible: false, generated: false, url: null };
  }

  const data = result.data;
  return {
    eligible: Boolean(data?.eligible),
    generated: Boolean(data?.generated),
    url: typeof data?.url === 'string' ? data.url : null,
    certificateId: typeof data?.certificateId === 'string' ? data.certificateId : undefined,
    certificateNumber: typeof data?.certificateNumber === 'string' ? data.certificateNumber : undefined,
    templateId: typeof data?.templateId === 'string' ? data.templateId : undefined,
    enrollmentId: typeof data?.enrollmentId === 'string' ? data.enrollmentId : undefined,
    userId: typeof data?.userId === 'string' ? data.userId : undefined,
  };
}

export async function handleCourseCompletion(
  courseId: string,
  courseData: { title?: string; overallProgress?: number; finalGrade?: number; score?: number },
  _studentName: string,
): Promise<CertificateCompletionResult> {
  if ((courseData.overallProgress ?? 0) < 100) {
    return {
      showCertificateNotification: false,
      eligibility: { eligible: false, reason: 'Course is not complete yet.' },
    };
  }

  const status = await getCertificateStatus(courseId);
  if (!status.eligible) {
    return {
      showCertificateNotification: false,
      eligibility: { eligible: false, reason: 'No active certificate template is available for this course.' },
    };
  }

  const eligibility: CertificateCompletionResult['eligibility'] = {
    courseId,
    courseTitle: courseData.title ?? 'Course',
    completedAt: new Date(),
    finalGrade: courseData.finalGrade ?? courseData.score,
  };

  if (status.templateId) eligibility.templateId = status.templateId;
  if (status.enrollmentId) eligibility.enrollmentId = status.enrollmentId;
  if (status.userId) eligibility.userId = status.userId;
  if (status.certificateId) eligibility.certificateId = status.certificateId;
  if (status.certificateNumber) eligibility.certificateNumber = status.certificateNumber;
  if (status.url) eligibility.certificateUrl = status.url;

  return {
    showCertificateNotification: true,
    eligibility,
  };
}

export const CourseCompletionCertificateService = {
  generateCertificate,
  getCertificateById,
  verifyCertificate,
  downloadCertificate,
  getCertificateStatus,
  generate: generateCertificate,
  check: getCertificateStatus,
  handleCourseCompletion,
};

export const certificateService = CourseCompletionCertificateService;

export default certificateService;
