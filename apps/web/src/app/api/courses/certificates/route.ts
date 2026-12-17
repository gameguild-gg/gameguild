import { getToken } from '@/auth';
import { createServerClient, type ApiError } from '@game-guild/client';
import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

function getApiUrl(): string {
  return DEFAULT_API_URL.replace(/\/$/, '');
}

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

function getBackendError(error: ApiError): string {
  const problem = (error.metadata?.problem ?? {}) as {
    title?: unknown;
    error?: unknown;
    message?: unknown;
    detail?: unknown;
  };
  const candidate = [problem.title, problem.error, problem.message, problem.detail].find(
    (value): value is string => typeof value === 'string' && value.trim().length > 0,
  );
  return candidate ?? error.message ?? 'Backend request failed.';
}

function certClient(token?: string) {
  return createServerClient({
    baseUrl: getApiUrl(),
    ...(token ? { auth: { getAccessToken: () => Promise.resolve(token) } } : {}),
  });
}

async function getAuthHeader(): Promise<Record<string, string> | NextResponse> {
  const token = await getToken();
  if (!token) {
    return jsonError('You must be signed in to manage certificates.', 401);
  }

  return { Authorization: `Bearer ${token}` };
}

async function getJson<T>(path: string, authHeader?: Record<string, string>): Promise<T | null> {
  const token = authHeader?.Authorization?.replace(/^Bearer\s+/i, '');
  const result = await certClient(token).request<T>({ method: 'GET', path, cache: 'no-store' });

  if (result.ok) return result.data;

  if (result.error.status === 404 || result.error.status === 403 || result.error.status === 401) {
    return null;
  }

  throw new Error(getBackendError(result.error));
}

interface CertificateTemplateDto {
  id?: string;
  isActive?: boolean;
}

interface CertificateDto {
  id?: string;
  templateId?: string;
  enrollmentId?: string;
  userId?: string;
  courseId?: string;
  certificateNumber?: string;
  status?: string;
}

interface UserProgressDto {
  enrollmentId?: string;
  courseId?: string;
  userId?: string;
  completionPercentage?: number;
  completedAt?: string | null;
}

function toCertificateUrl(certificate: CertificateDto | undefined): string | null {
  if (!certificate) return null;
  if (certificate.certificateNumber) return `/certificates/${certificate.certificateNumber}`;
  if (certificate.id) return `/certificates/${certificate.id}`;
  return null;
}

async function getStatus(request: NextRequest): Promise<NextResponse> {
  const authHeader = await getAuthHeader();
  if (authHeader instanceof NextResponse) return authHeader;

  const courseId = request.nextUrl.searchParams.get('courseId')?.trim();
  if (!courseId) {
    return jsonError('A course id is required.', 400);
  }

  const [templates, certificates] = await Promise.all([
    getJson<CertificateTemplateDto[]>(`/api/certificates/templates/course/${encodeURIComponent(courseId)}`, authHeader),
    getJson<CertificateDto[]>('/api/certificates/my', authHeader),
  ]);
  const progress = await getJson<UserProgressDto>(`/v1/courses/${encodeURIComponent(courseId)}/me/progress`, authHeader);

  const activeTemplate = (templates ?? []).find((template) => template.isActive !== false);
  const certificate = (certificates ?? []).find(
    (candidate) => candidate.courseId === courseId && candidate.status?.toLowerCase() !== 'revoked',
  );

  return NextResponse.json({
    eligible: Boolean(activeTemplate),
    generated: Boolean(certificate),
    templateId: activeTemplate?.id ?? null,
    enrollmentId: certificate?.enrollmentId ?? progress?.enrollmentId ?? null,
    userId: certificate?.userId ?? progress?.userId ?? null,
    certificateId: certificate?.id ?? null,
    certificateNumber: certificate?.certificateNumber ?? null,
    url: toCertificateUrl(certificate),
  });
}

async function getCertificate(request: NextRequest): Promise<NextResponse> {
  const authHeader = await getAuthHeader();
  if (authHeader instanceof NextResponse) return authHeader;

  const certificateId = request.nextUrl.searchParams.get('certificateId')?.trim();
  if (!certificateId) {
    return jsonError('A certificate id is required.', 400);
  }

  const certificate = await getJson<CertificateDto>(`/api/certificates/${encodeURIComponent(certificateId)}`, authHeader);
  if (!certificate) {
    return jsonError('Certificate not found.', 404);
  }

  return NextResponse.json(certificate);
}

async function verifyCertificate(request: NextRequest): Promise<NextResponse> {
  const certificateNumber = request.nextUrl.searchParams.get('certificateNumber')?.trim();
  if (!certificateNumber) {
    return jsonError('A certificate number is required.', 400);
  }

  const verification = await getJson(`/api/certificates/verify/${encodeURIComponent(certificateNumber)}`);
  if (!verification) {
    return jsonError('Certificate could not be verified.', 404);
  }

  return NextResponse.json(verification);
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const mode = request.nextUrl.searchParams.get('mode') ?? 'status';
    if (mode === 'verify') return verifyCertificate(request);
    if (mode === 'certificate') return getCertificate(request);
    return getStatus(request);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Certificate request failed.', 502);
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const authHeader = await getAuthHeader();
  if (authHeader instanceof NextResponse) return authHeader;

  const body = await request.json();
  const templateId = typeof body?.templateId === 'string' ? body.templateId.trim() : '';
  const enrollmentId = typeof body?.enrollmentId === 'string' ? body.enrollmentId.trim() : '';
  const userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
  const courseId = typeof body?.courseId === 'string' ? body.courseId.trim() : '';

  if (!templateId || !enrollmentId || !userId || !courseId) {
    return jsonError('templateId, enrollmentId, userId, and courseId are required to issue a certificate.', 400);
  }

  const token = authHeader.Authorization.replace(/^Bearer\s+/i, '');
  const result = await certClient(token).request<unknown>({
    method: 'POST',
    path: '/api/certificates/issue',
    body: { templateId, enrollmentId, userId, courseId },
    cache: 'no-store',
  });

  if (!result.ok) {
    return jsonError(getBackendError(result.error), result.error.status);
  }

  return NextResponse.json(result.data, { status: 200 });
}
