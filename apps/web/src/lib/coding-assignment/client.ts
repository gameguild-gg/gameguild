/**
 * Typed wrappers for the v1 coding-assignment endpoints on
 * `LearningCoursesProgramcontent`:
 *
 *   GET  /v1.0/courses/{programId}/content/{contentId}/coding-assignment         (student/public)
 *   GET  /v1.0/courses/{programId}/content/{contentId}/coding-assignment/full     (instructor/full)
 *   PUT  /v1.0/courses/{programId}/content/{contentId}/coding-assignment         (instructor/upsert)
 *
 * Bypasses the generated module methods because the codegen Zod schema strips
 * unknown keys, which would silently drop the polymorphic `Test` variant
 * fields (`Stdin`/`Stdout`/`Function`/`Result`). Going through
 * `client.request<unknown>()` + the runtime guards in `./types.ts` keeps the
 * typed shape intact.
 */

import { getRequestAuthContext } from '@/auth';
import { createServerClient } from '@game-guild/client';
import {
  isRecord,
  narrowCodingAssignmentContent,
  type CodingAssignmentContent,
} from './types';

export type {
  CodingAssignmentContent,
  CodingEnvironment,
  WorkspaceData,
  TestSuite,
  Test,
  StandardTest,
  FunctionalTestGroup,
  FunctionalTestCase,
  TestFunctionData,
  FunctionParameter,
  FunctionParameterWithName,
  FunctionParameterType,
  FunctionParameterValue,
  BundleFileMeta,
  GradingConfig,
  FileVisibility,
  FileEncoding,
  TestKind,
  CodingExerciseType,
} from './types';

export {
  isStandardTest,
  isFunctionalTestGroup,
  isFunctionalTestCase,
  isTest,
  isTestFunctionData,
  isFunctionParameter,
  isFunctionParameterWithName,
  isRecord,
  narrowCodingAssignmentContent,
  TEST_KIND,
} from './types';

async function getApiClient() {
  const { token, tenantId } = await getRequestAuthContext();
  if (!token || !tenantId) return null;
  const apiUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:8080';
  return createServerClient({
    baseUrl: apiUrl,
    auth: { getAccessToken: () => Promise.resolve(token) },
    tenant: { getTenantId: () => Promise.resolve(tenantId) },
    cache: 'no-store',
  });
}

export type PutCodingAssignmentResult =
  | { success: true }
  | { success: false; error: string };

export type GetCodingAssignmentFullResult =
  | { success: true; data: CodingAssignmentContent | null }
  | { success: false; status: number; error: string };

function extractError(err: unknown): string {
  if (!isRecord(err)) return 'An unexpected error occurred.';
  // Prefer field-level detail (e.g. "$.Environment.Tools: required") over the
  // generic ASP.NET ProblemDetails title ("One or more validation errors
  // occurred.") — ApiError carries ProblemDetails.errors as fieldErrors.
  if (isRecord(err.fieldErrors)) {
    const lines = Object.entries(err.fieldErrors)
      .filter(([, msgs]) => Array.isArray(msgs) && msgs.length > 0)
      .map(([field, msgs]) => `${field}: ${(msgs as unknown[]).map(String).join(', ')}`);
    if (lines.length > 0) return `Validation: ${lines.join('; ')}`;
  }
  const detail = typeof err.detail === 'string' ? err.detail : undefined;
  const message = typeof err.message === 'string' ? err.message : undefined;
  return detail || message || 'An unexpected error occurred.';
}

/**
 * Student-facing fetch of a coding assignment.
 *
 * Hits `GET /v1.0/courses/{programId}/content/{contentId}/coding-assignment`.
 * Backend enrolls the caller via `HasStudentAccessAsync` and strips Private
 * tests + Private files before responding.
 *
 * Returns the typed content, or `null` on any failure (404, 403, network,
 * shape mismatch) — callers treat null as "no content available".
 */
export async function getCodingAssignmentPublic(
  programId: string,
  contentId: string,
): Promise<CodingAssignmentContent | null> {
  try {
    const client = await getApiClient();
    if (!client) return null;
    const result = await client.request<unknown>({
      method: 'GET',
      path: `/v1.0/courses/${programId}/content/${contentId}/coding-assignment`,
      requiresAuth: true,
    });
    if (!result.ok) return null;
    return narrowCodingAssignmentContent(result.data);
  } catch (err) {
    console.error('getCodingAssignmentPublic: unexpected error', err);
    return null;
  }
}

/**
 * Instructor-facing fetch of a coding assignment (includes Private tests + files).
 *
 * Hits `GET /v1.0/courses/{programId}/content/{contentId}/coding-assignment/full`.
 * Backend requires the same contextual Edit capability as the authoring draft.
 * Only 404 means no published definition; access, transport and invalid-data
 * failures remain explicit so the host cannot initialize an empty editor.
 */
export async function getCodingAssignmentFull(
  programId: string,
  contentId: string,
): Promise<GetCodingAssignmentFullResult> {
  try {
    const client = await getApiClient();
    if (!client) return { success: false, status: 401, error: 'Sign in and select a tenant to edit this exercise.' };
    const result = await client.request<unknown>({
      method: 'GET',
      path: `/v1.0/courses/${programId}/content/${contentId}/coding-assignment/full`,
      requiresAuth: true,
    });
    if (!result.ok) {
      if (result.error.status === 404) return { success: true, data: null };
      return { success: false, status: result.error.status, error: extractError(result.error) };
    }
    const data = narrowCodingAssignmentContent(result.data);
    return data
      ? { success: true, data }
      : { success: false, status: 502, error: 'The coding exercise definition is invalid.' };
  } catch {
    return { success: false, status: 0, error: 'The coding exercise definition could not be loaded.' };
  }
}

/**
 * Author or replace a coding assignment.
 *
 * Hits `PUT /v1.0/courses/{programId}/content/{contentId}/coding-assignment`.
 * Backend re-runs the FluentValidation rules server-side and returns
 * `Error.Validation(code, message)` on rejection.
 *
 * Returns `{success: true}` on HTTP 200, `{success: false, error}` on any
 * failure — `error` is the validation message (or fetch error) for display.
 */
export async function putCodingAssignment(
  programId: string,
  contentId: string,
  content: CodingAssignmentContent,
): Promise<PutCodingAssignmentResult> {
  try {
    const client = await getApiClient();
    if (!client) return { success: false, error: 'Sign in and select a tenant to edit this exercise.' };
    const result = await client.request<unknown>({
      method: 'PUT',
      path: `/v1.0/courses/${programId}/content/${contentId}/coding-assignment`,
      body: content,
      requiresAuth: true,
    });
    if (!result.ok) {
      return { success: false, error: extractError(result.error) };
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: `Unexpected error: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}
