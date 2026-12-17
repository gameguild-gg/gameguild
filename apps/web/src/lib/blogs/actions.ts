'use server';

import { getRequestAuthContext } from '@/auth';
import { verifyTurnstileToken } from '@/lib/antibot/turnstile';
import { forwardedIpHeaders } from '@/lib/server/forwarded-headers';
import { createServerClient } from '@game-guild/client';

import type {
  AddBlogCommentInput,
  BlogComment,
  BlogPostDetail,
  CreateBlogPostInput,
  UpdateBlogPostDraftInput,
} from './types';

const apiBaseUrl = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8080'
).replace(/\/$/, '');

export type BlogActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; status: number; code?: string }
  | {
      success: false;
      error: string;
      status: 409;
      code: 'revision-conflict';
      expectedRevision: number;
      currentRevision: number;
    };

function readProblemField(body: unknown, name: string): unknown {
  if (body && typeof body === 'object' && name in body) {
    return (body as Record<string, unknown>)[name];
  }
  return undefined;
}

/** Transport failures (redirect refused, offline) stay exceptions, not results. */
function rethrowNetworkFailure(error: { code: string; message: string; cause?: unknown }): void {
  if (error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT') {
    throw error.cause instanceof Error ? error.cause : new Error(error.message);
  }
}

function createBlogApiClient(token: string | null, tenantId: string | null) {
  return createServerClient({
    baseUrl: apiBaseUrl,
    ...(token ? { auth: { getAccessToken: () => Promise.resolve(token) } } : {}),
    ...(tenantId ? { tenant: { getTenantId: () => Promise.resolve(tenantId) } } : {}),
  });
}

/**
 * Maps a failed API response to a typed action result. 409 ProblemDetails
 * responses carry `expectedRevision`/`currentRevision` and surface as the
 * `revision-conflict` variant so the editor can offer a reload.
 */
async function blogRequest<T>(
  path: string,
  init?: { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: string; headers?: Record<string, string> },
): Promise<BlogActionResult<T>> {
  const { token, tenantId } = await getRequestAuthContext();
  if (!token || !tenantId) {
    return {
      success: false,
      error: 'You must be signed in to manage blog posts.',
      status: 401,
    };
  }

  const client = createBlogApiClient(token, tenantId);
  const result = await client.requestRaw<T>({
    method: init?.method ?? 'GET',
    path,
    ...(init?.body ? { body: JSON.parse(init.body) as unknown } : {}),
    ...(init?.headers ? { headers: init.headers } : {}),
    cache: 'no-store',
  });

  if (!result.ok) {
    rethrowNetworkFailure(result.error);
    const problem = result.error.metadata?.problem ?? null;
    const detail = readProblemField(problem, 'detail');
    const title = readProblemField(problem, 'title');
    const message =
      (typeof detail === 'string' && detail) ||
      (typeof title === 'string' && title) ||
      result.error.message ||
      'Blog request failed.';

    if (result.error.status === 409) {
      return {
        success: false,
        error: message,
        status: 409,
        code: 'revision-conflict',
        expectedRevision: Number(readProblemField(problem, 'expectedRevision') ?? 0),
        currentRevision: Number(readProblemField(problem, 'currentRevision') ?? 0),
      };
    }

    return {
      success: false,
      error: message,
      status: result.error.status,
      code: typeof readProblemField(problem, 'code') === 'string' ? (readProblemField(problem, 'code') as string) : undefined,
    };
  }

  return { success: true, data: result.data.data };
}

function path(postId: string, suffix = ''): string {
  return `/api/social/blog/posts/${encodeURIComponent(postId)}${suffix}`;
}

const REACTION_TARGET_TYPE = 'BlogPost';
const REACTION_TYPE = 'Like';

export async function fetchViewerReaction(postId: string): Promise<{ reacted: boolean }> {
  const { token } = await getRequestAuthContext();
  if (!token) return { reacted: false };
  const result = await createBlogApiClient(token, null).request<{ type?: string } | null>({
    method: 'GET',
    path: `/api/social/reactions/me/target/${REACTION_TARGET_TYPE}/${encodeURIComponent(postId)}`,
    cache: 'no-store',
  });
  if (!result.ok) rethrowNetworkFailure(result.error);
  return { reacted: result.ok && result.data?.type != null };
}

export async function setReaction(postId: string, react: boolean): Promise<{ ok: boolean }> {
  const { token, tenantId } = await getRequestAuthContext();
  if (!token || !tenantId) return { ok: false };
  const result = await createBlogApiClient(token, tenantId).request<unknown>({
    method: react ? 'PUT' : 'DELETE',
    path: '/api/social/reactions',
    body: react
      ? { targetType: REACTION_TARGET_TYPE, targetId: postId, type: REACTION_TYPE }
      : { targetType: REACTION_TARGET_TYPE, targetId: postId },
    cache: 'no-store',
  });
  if (!result.ok) rethrowNetworkFailure(result.error);
  return { ok: result.ok };
}

export async function createPost(input: CreateBlogPostInput) {
  const result = await blogRequest<BlogPostDetail>('/api/social/blog/posts', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (!result.success) return result;

  const primaryAuthorId = (result.data as { primaryAuthorId?: string }).primaryAuthorId;
  const handle = primaryAuthorId ? await fetchProfileHandle(primaryAuthorId) : null;
  const slug = result.data.slug;
  const editUrl = handle && slug ? `/blogs/${encodeURIComponent(handle)}/${encodeURIComponent(slug)}/edit` : null;
  return { success: true as const, data: result.data, editUrl };
}

async function fetchProfileHandle(userId: string): Promise<string | null> {
  const { token, tenantId } = await getRequestAuthContext();
  if (!token || !tenantId) return null;

  const result = await createBlogApiClient(token, tenantId).request<{ handle?: unknown } | null>({
    method: 'GET',
    path: `/api/social/profiles/users/${encodeURIComponent(userId)}/or-create`,
    cache: 'no-store',
  });
  if (!result.ok) {
    rethrowNetworkFailure(result.error);
    return null;
  }

  const profile = result.data;
  return typeof profile?.handle === 'string' && profile.handle ? profile.handle : null;
}

/**
 * Public comment page for a post. Server action wrapper so client components
 * never import `@/lib/blogs/queries` (it chains to `@/auth` → `next/headers`,
 * which cannot be bundled for the client).
 */
export async function getBlogPostCommentsPage(
  postId: string,
  cursor?: { afterCreatedAt?: string; afterId?: string },
): Promise<{ items: BlogComment[]; hasMore: boolean } | null> {
  const { getBlogPostComments } = await import('./queries');
  const page = await getBlogPostComments(postId, cursor);
  if (!page) return null;
  return { items: page.items, hasMore: page.hasMore };
}

export async function updateDraft(postId: string, input: UpdateBlogPostDraftInput) {
  return blogRequest<BlogPostDetail>(path(postId), {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function changeSlug(postId: string, newSlug: string) {
  return blogRequest<BlogPostDetail>(path(postId, '/slug'), {
    method: 'POST',
    body: JSON.stringify({ newSlug }),
  });
}

export async function coauthorAdd(postId: string, userId: string) {
  return blogRequest<void>(path(postId, '/coauthors'), {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}

export async function coauthorRemove(postId: string, userId: string) {
  return blogRequest<void>(path(postId, `/coauthors/${encodeURIComponent(userId)}`), {
    method: 'DELETE',
  });
}

export async function transferPrimary(postId: string, newPrimaryUserId: string) {
  return blogRequest<BlogPostDetail>(path(postId, '/transfer-primary'), {
    method: 'POST',
    body: JSON.stringify({ newPrimaryUserId }),
  });
}

export async function publish(postId: string) {
  return blogRequest<BlogPostDetail>(path(postId, '/publish'), { method: 'POST' });
}

export async function unpublish(postId: string) {
  return blogRequest<BlogPostDetail>(path(postId, '/unpublish'), { method: 'POST' });
}

export async function deletePost(postId: string) {
  return blogRequest<void>(path(postId), { method: 'DELETE' });
}

/**
 * Public comment write surface. `turnstileToken` is consumed here — verified
 * server-side before any API call and never forwarded to the backend body.
 */
export async function addComment(
  postId: string,
  input: AddBlogCommentInput & { turnstileToken?: string | null },
) {
  const { turnstileToken, ...comment } = input;
  const verification = await verifyTurnstileToken(turnstileToken);
  if (!verification.success) {
    return {
      success: false,
      error: 'Bot check failed. Please refresh and try again.',
      status: 403,
    } satisfies BlogActionResult<BlogComment>;
  }
  return blogRequest<BlogComment>(path(postId, '/comments'), {
    method: 'POST',
    body: JSON.stringify(comment),
    headers: { ...(await forwardedIpHeaders()) },
  });
}

export async function deleteComment(commentId: string) {
  return blogRequest<void>(`/api/social/blog/comments/${encodeURIComponent(commentId)}`, {
    method: 'DELETE',
  });
}

export interface CreateAiRunInput {
  conversationId?: string | null;
  postRevision: number;
  instruction: string;
  proposalKind: string;
  selection?: string | null;
  idempotencyKey?: string | null;
}

export async function createAiRun(postId: string, input: CreateAiRunInput) {
  return blogRequest<Record<string, unknown>>(path(postId, '/ai/runs'), {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function cancelAiRun(postId: string, runId: string) {
  return blogRequest<Record<string, unknown>>(path(postId, `/ai/runs/${encodeURIComponent(runId)}/cancel`), {
    method: 'POST',
  });
}

export async function getAiRun(postId: string, runId: string) {
  return blogRequest<Record<string, unknown>>(path(postId, `/ai/runs/${encodeURIComponent(runId)}`));
}

/**
 * Conflict recovery: re-fetches the acting user's post by its current route
 * through the authoring API (server-only client), returning the latest
 * revision + full draft so the editor can discard local edits.
 */
export async function reloadLatestPost(handle: string, slug: string) {
  const { getMyPostBySlug } = await import('./queries');
  const lookup = await getMyPostBySlug(handle, slug);
  if (lookup.status !== 'ok') {
    return { success: false as const, error: 'The latest version could not be loaded.' };
  }
  return { success: true as const, post: lookup.post };
}

/** Resolves a profile handle to a userId for co-author adds. */
export async function resolveProfileByHandle(handle: string): Promise<
  { success: true; userId: string } | { success: false; error: string }
> {
  const clean = handle.trim().replace(/^@/, '');
  if (!clean) return { success: false, error: 'A handle is required.' };

  const { token, tenantId } = await getRequestAuthContext();
  const result = await createBlogApiClient(token, tenantId).request<{ userId?: unknown } | null>({
    method: 'GET',
    path: `/api/social/profiles/@${encodeURIComponent(clean)}`,
    cache: 'no-store',
  });
  if (!result.ok) {
    rethrowNetworkFailure(result.error);
    return { success: false, error: `No profile found for @${clean}.` };
  }

  const profile = result.data;
  if (!profile || typeof profile.userId !== 'string' || !profile.userId) {
    return { success: false, error: `No profile found for @${clean}.` };
  }
  return { success: true, userId: profile.userId };
}

/** Viewer identity + handle for the blog editor surfaces. */
export async function getViewerBlogAuthor(): Promise<{ userId: string | null; handle: string | null }> {
  const { session, token, tenantId } = await getRequestAuthContext();
  const userId = session && typeof session !== 'function' ? session.user?.id ?? null : null;
  if (!userId) return { userId: null, handle: null };

  const result = await createBlogApiClient(token, tenantId).request<{ handle?: unknown } | null>({
    method: 'GET',
    path: `/api/social/profiles/users/${encodeURIComponent(userId)}/or-create`,
    cache: 'no-store',
  });
  if (!result.ok) {
    rethrowNetworkFailure(result.error);
    return { userId, handle: null };
  }

  const profile = result.data;
  return { userId, handle: typeof profile?.handle === 'string' ? profile.handle : null };
}

export async function applyProposal(postId: string, proposalId: string, postRevision: number, cursorOffset?: number) {
  return blogRequest<Record<string, unknown>>(path(postId, `/ai/proposals/${encodeURIComponent(proposalId)}/apply`), {
    method: 'POST',
    body: JSON.stringify({ postRevision, cursorOffset }),
  });
}

export async function discardProposal(postId: string, proposalId: string) {
  return blogRequest<Record<string, unknown>>(path(postId, `/ai/proposals/${encodeURIComponent(proposalId)}`), {
    method: 'DELETE',
  });
}
