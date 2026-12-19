import { getToken } from '@/auth';
import { createServerClient, type ApiError } from '@game-guild/client';
import { verifyTurnstileToken } from '@/lib/antibot/turnstile';
import { forwardedIpHeaders } from '@/lib/server/forwarded-headers';
import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
const GUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function getApiUrl(): string {
  return DEFAULT_API_URL.replace(/\/$/, '');
}

function mapReason(reason: unknown): number {
  const normalized = typeof reason === 'string' ? reason.trim().toLowerCase() : '';
  switch (normalized) {
    case 'inappropriate':
      return 1;
    case 'copyright':
      return 2;
    case 'spam':
      return 3;
    case 'violence':
      return 4;
    case 'harassment':
      return 5;
    case 'misinformation':
      return 6;
    case 'technical':
    default:
      return 99;
  }
}

function mapReviewDecision(status: unknown): number {
  const normalized = typeof status === 'string' ? status.trim().toLowerCase() : '';
  if (normalized === 'dismissed') return 0;
  return 5;
}

function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 400 });
}

function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function readRequestBody(request: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return isJsonObject(body) ? body : null;
  } catch {
    return null;
  }
}


function readString(body: Record<string, unknown>, key: string): string | undefined {
  const value = body[key];
  return typeof value === 'string' ? value : undefined;
}

async function getAuthHeader(): Promise<Record<string, string> | NextResponse> {
  const token = await getToken();
  if (!token) {
    return NextResponse.json({ error: 'You must be signed in to report content.' }, { status: 401 });
  }

  return { Authorization: `Bearer ${token}` };
}

function createApiClient(authHeader: Record<string, string>) {
  const token = authHeader.Authorization?.replace(/^Bearer\s+/i, '');
  return createServerClient({
    baseUrl: getApiUrl(),
    ...(token ? { auth: { getAccessToken: () => Promise.resolve(token) } } : {}),
  });
}

function backendError(error: ApiError): string {
  const problem = (error.metadata?.problem ?? {}) as Record<string, unknown>;
  for (const key of ['title', 'error', 'message', 'detail']) {
    const value = problem[key];
    if (typeof value === 'string' && value.trim().length > 0) return value;
  }
  return error.message || 'Backend request failed.';
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const authHeader = await getAuthHeader();
  if (authHeader instanceof NextResponse) return authHeader;

  const body = await readRequestBody(request);
  if (!body) return badRequest('A valid JSON object is required.');

  // Public write surface: verify the Turnstile token before proxying. The
  // token is consumed here and never included in the forwarded body below.
  const verification = await verifyTurnstileToken(readString(body, 'turnstileToken'));
  if (!verification.success) {
    return NextResponse.json({ error: 'bot-check-failed' }, { status: 403 });
  }

  const contentId = readString(body, 'contentId')?.trim() ?? '';
  if (!GUID_PATTERN.test(contentId)) {
    return badRequest('This learning content is not backed by a reportable asset reference yet.');
  }

  const result = await createApiClient(authHeader).requestRaw<unknown>({
    method: 'POST',
    path: `/v1/assets/${contentId}:report`,
    headers: await forwardedIpHeaders(),
    body: {
      reason: mapReason(readString(body, 'reason') ?? readString(body, 'reportType')),
      description: readString(body, 'description') ?? null,
    },
    cache: 'no-store',
  });

  if (!result.ok) {
    return NextResponse.json({ error: backendError(result.error) }, { status: result.error.status });
  }

  return NextResponse.json(result.data.data);
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const authHeader = await getAuthHeader();
  if (authHeader instanceof NextResponse) return authHeader;

  const contentId = request.nextUrl.searchParams.get('contentId')?.trim() ?? '';
  if (!GUID_PATTERN.test(contentId)) {
    return badRequest('A valid asset reference id is required to load reports.');
  }

  const result = await createApiClient(authHeader).requestRaw<unknown>({
    method: 'GET',
    path: `/v1/admin/assets/${contentId}/reports`,
    cache: 'no-store',
  });

  if (!result.ok) {
    return NextResponse.json({ error: backendError(result.error) }, { status: result.error.status });
  }

  return NextResponse.json(result.data.data);
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  const authHeader = await getAuthHeader();
  if (authHeader instanceof NextResponse) return authHeader;

  const body = await readRequestBody(request);
  if (!body) return badRequest('A valid JSON object is required.');
  const reportId = readString(body, 'reportId')?.trim() ?? '';
  if (!GUID_PATTERN.test(reportId)) {
    return badRequest('A valid report id is required.');
  }

  const result = await createApiClient(authHeader).requestRaw<unknown>({
    method: 'POST',
    path: `/v1/admin/assets/reports/${reportId}:review`,
    body: {
      decision: mapReviewDecision(readString(body, 'status')),
      notes: readString(body, 'notes') ?? null,
    },
    cache: 'no-store',
  });

  if (!result.ok) {
    return NextResponse.json({ error: backendError(result.error) }, { status: result.error.status });
  }

  return NextResponse.json(result.data.data);
}
