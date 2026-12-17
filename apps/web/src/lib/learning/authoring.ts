"use server";

import { getRequestAuthContext } from "@/auth";
import { createServerClient } from "@game-guild/client";
import type {
  LearningCoursesLessonContentFormat,
  LearningCoursesProgramContentType,
  LearningCoursesVisibility,
} from "@game-guild/client";

const apiBaseUrl = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080"
).replace(/\/$/, "");

export type AiProposalKind =
  | "ReplaceDocument"
  | "InsertAtCursor"
  | "LexicalPatch"
  | "QuizPatch"
  | "MetadataPatch";

export interface AuthoringContentPayload {
  title: string;
  slug: string;
  description?: string | null;
  type: LearningCoursesProgramContentType;
  body?: string | null;
  jsonBody?: Record<string, unknown> | null;
  lessonFormat?: LearningCoursesLessonContentFormat | null;
  activitySettings?: Record<string, unknown> | null;
  isRequired: boolean;
  estimatedMinutes?: number | null;
  estimatedMinutesSource: "Auto" | "Manual";
  visibility: LearningCoursesVisibility;
}

export interface AuthoringDraft {
  id: string;
  programId: string;
  contentId: string;
  payload: AuthoringContentPayload;
  basePublishedVersion: number;
  revision: number;
  eTag: string;
  lastEditedBy: string;
  lastEditedAt: string;
}

export interface PublishedAuthoringContent {
  slug: string;
}

export interface AiCreditUsage {
  availableSoftCredits: number;
  maximumEstimatedCost: number;
  inputTokens: number;
  outputTokens: number;
  settledCost: number;
  releasedAmount: number;
  currency: string;
}

export interface AiProposal {
  id: string;
  runId: string;
  baseDraftRevision: number;
  kind: AiProposalKind;
  status: "Pending" | "Applied" | "Discarded";
  originalContent: string;
  proposedContent: string;
  proposedAt: string;
}

export interface AiAuthoringRun {
  id: string;
  conversationId: string;
  contentId: string;
  baseDraftRevision: number;
  proposalKind: AiProposalKind;
  status: "Queued" | "Reserved" | "Running" | "Completed" | "Failed" | "Cancelled";
  instruction: string;
  provider?: string | null;
  model?: string | null;
  createdAt: string;
  startedAt?: string | null;
  completedAt?: string | null;
  usage: AiCreditUsage;
  proposal?: AiProposal | null;
  errorCode?: string | null;
  errorMessage?: string | null;
}

export interface AiEntitlement {
  availableSoftCredits: number;
  reservedSoftCredits: number;
  settledSoftCredits: number;
  currency: string;
}

export interface AiAuthoringMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  runId?: string | null;
  createdAt: string;
}

export interface AiAuthoringConversation {
  id: string;
  contentId: string;
  authorId: string;
  lastMessageAt: string;
  messages: AiAuthoringMessage[];
}

export type AuthoringActionResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      error: string;
      status: number;
      code?: string;
      currentRevision?: number;
    };

async function authoringRequest<T>(
  path: string,
  init?: { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: string },
): Promise<AuthoringActionResult<T>> {
  const { token, tenantId } = await getRequestAuthContext();
  if (!token || !tenantId) {
    return {
      success: false,
      error: "You must be signed in to edit this lesson.",
      status: 401,
    };
  }

  const client = createServerClient({
    baseUrl: apiBaseUrl,
    auth: { getAccessToken: () => Promise.resolve(token) },
    tenant: { getTenantId: () => Promise.resolve(tenantId) },
  });
  const result = await client.requestRaw<T | null>({
    method: init?.method ?? "GET",
    path,
    ...(init?.body ? { body: JSON.parse(init.body) as unknown } : {}),
    cache: "no-store",
  });

  if (!result.ok) {
    // Transport failures (refused redirect, offline) stay exceptions, not results.
    if (result.error.code === "NETWORK_ERROR" || result.error.code === "TIMEOUT") {
      throw result.error.cause instanceof Error ? result.error.cause : new Error(result.error.message);
    }
    const details = (result.error.metadata?.problem ?? {}) as Record<string, unknown>;
    return {
      success: false,
      error:
        (typeof details.detail === "string" && details.detail) ||
        (typeof details.title === "string" && details.title) ||
        (result.error.message !== "Unknown error" ? result.error.message : "") ||
        "Authoring request failed.",
      status: result.error.status,
      code: typeof details.code === "string" ? details.code : undefined,
      currentRevision:
        typeof details.currentRevision === "number"
          ? details.currentRevision
          : undefined,
    };
  }
  // A non-JSON success body degrades to null, matching the previous contract.
  const parsed: unknown = result.data.data;
  return {
    success: true,
    data: (parsed !== null && typeof parsed === "object" ? parsed : null) as T,
  };
}

function path(courseId: string, contentId: string, suffix = "") {
  return `/v1/courses/${encodeURIComponent(courseId)}/content/${encodeURIComponent(contentId)}/authoring${suffix}`;
}

export async function getAuthoringDraft(courseId: string, contentId: string) {
  return authoringRequest<AuthoringDraft>(path(courseId, contentId));
}

export async function saveAuthoringDraft(
  courseId: string,
  contentId: string,
  revision: number,
  payload: AuthoringContentPayload,
) {
  return authoringRequest<AuthoringDraft>(path(courseId, contentId), {
    method: "PUT",
    body: JSON.stringify({ revision, payload }),
  });
}

export async function publishAuthoringDraft(
  courseId: string,
  contentId: string,
  revision: number,
) {
  return authoringRequest<{
    draft: AuthoringDraft;
    publishedContent: PublishedAuthoringContent;
  }>(
    path(courseId, contentId, "/publish"),
    { method: "POST", body: JSON.stringify({ revision }) },
  );
}

export async function getAiEntitlement(courseId: string, contentId: string) {
  return authoringRequest<AiEntitlement>(
    path(courseId, contentId, "/ai/entitlement"),
  );
}

export async function getAiConversations(courseId: string, contentId: string) {
  return authoringRequest<AiAuthoringConversation[]>(
    path(courseId, contentId, "/ai/conversations"),
  );
}

export async function createAiAuthoringRun(
  courseId: string,
  contentId: string,
  request: {
    conversationId?: string | null;
    draftRevision: number;
    instruction: string;
    proposalKind: AiProposalKind;
    selection?: string | null;
    idempotencyKey: string;
  },
) {
  return authoringRequest<AiAuthoringRun>(path(courseId, contentId, "/ai/runs"), {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export async function getAiAuthoringRun(
  courseId: string,
  contentId: string,
  runId: string,
) {
  return authoringRequest<AiAuthoringRun>(
    path(courseId, contentId, `/ai/runs/${encodeURIComponent(runId)}`),
  );
}

export async function cancelAiAuthoringRun(
  courseId: string,
  contentId: string,
  runId: string,
) {
  return authoringRequest<AiAuthoringRun>(
    path(courseId, contentId, `/ai/runs/${encodeURIComponent(runId)}/cancel`),
    { method: "POST" },
  );
}

export async function applyAiProposal(
  courseId: string,
  contentId: string,
  proposalId: string,
  draftRevision: number,
  cursorOffset?: number,
) {
  return authoringRequest<AuthoringDraft>(
    path(courseId, contentId, `/ai/proposals/${encodeURIComponent(proposalId)}/apply`),
    {
      method: "POST",
      body: JSON.stringify({ draftRevision, cursorOffset }),
    },
  );
}

export async function discardAiProposal(
  courseId: string,
  contentId: string,
  proposalId: string,
) {
  return authoringRequest<AiProposal>(
    path(courseId, contentId, `/ai/proposals/${encodeURIComponent(proposalId)}`),
    { method: "DELETE" },
  );
}
