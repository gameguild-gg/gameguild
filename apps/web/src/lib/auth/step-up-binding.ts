/**
 * Shared client-safe step-up authentication types and helpers (#1380 §D.2).
 *
 * Kept separate from `'use server'` action files so client components can import
 * constants, types, and metadata parsers without pulling server-only dependencies
 * into the browser bundle.
 */

export type StepUpMethod = 'Email' | 'Totp' | 'BackupCode';

export interface StepUpOperationBinding {
  operationType: string;
  targetReference: string;
  payloadHash: string;
}

export interface StepUpRequiredMetadata {
  availableMethods: StepUpMethod[];
  reason?: string;
  expiresAt?: string;
}

export interface StepUpChallengeRequirement {
  binding: StepUpOperationBinding;
  availableMethods: StepUpMethod[];
  reason?: string;
}

/** Server-enforced resend throttle window after sending a step-up email code (#1380). */
export const STEP_UP_EMAIL_CODE_RESEND_WINDOW_SECONDS = 60;

const SUPPORTED_INTERACTIVE_METHODS = new Set<string>(['Email', 'Totp', 'BackupCode']);

/**
 * Extracts structured step-up metadata from an API error returned on HTTP 423/403.
 * Returns `null` when the error does not carry a `stepUpRequired` payload.
 */
export function parseStepUpMetadata(error: unknown): StepUpRequiredMetadata | null {
  if (!error || typeof error !== 'object') {
    return null;
  }

  const metadata = (error as { metadata?: unknown }).metadata;
  if (!metadata || typeof metadata !== 'object') {
    return null;
  }

  const rawStepUp = (metadata as { stepUp?: unknown }).stepUp;
  if (!rawStepUp || typeof rawStepUp !== 'object') {
    return null;
  }

  const payload = rawStepUp as Record<string, unknown>;
  if (payload.stepUpRequired !== true) {
    return null;
  }

  const rawMethods = Array.isArray(payload.availableMethods) ? payload.availableMethods : [];
  const availableMethods = rawMethods.filter(
    (method): method is StepUpMethod => typeof method === 'string' && SUPPORTED_INTERACTIVE_METHODS.has(method),
  );

  return {
    availableMethods,
    ...(typeof payload.reason === 'string' && payload.reason.trim() ? { reason: payload.reason.trim() } : {}),
    ...(typeof payload.expiresAt === 'string' && payload.expiresAt.trim() ? { expiresAt: payload.expiresAt.trim() } : {}),
  };
}
