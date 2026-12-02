'use server';

import { getToken } from '@/auth';
import {
  createServerClient,
  GeneratedApi,
  getRetryAfter,
} from '@game-guild/client';
import {
  STEP_UP_EMAIL_CODE_RESEND_WINDOW_SECONDS,
  type StepUpMethod,
  type StepUpOperationBinding,
} from './step-up-binding';

function getStepUpModule() {
  const apiUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:8080';
  const client = createServerClient({
    baseUrl: apiUrl,
    auth: { getAccessToken: () => getToken() },
  });
  return new GeneratedApi.AuthStepUpModule(client);
}

export type CreateStepUpChallengeResult =
  | { success: true; challengeId: string; expiresAt?: string }
  | { success: false; message: string };

export type SendStepUpEmailCodeResult =
  | {
      success: true;
      emailMasked: string;
      expiresInSeconds?: number;
      retryAfterSeconds: number;
    }
  | {
      success: false;
      message: string;
      retryAfterSeconds?: number;
    };

export type VerifyStepUpChallengeResult =
  | { success: true; receipt: string; expiresAt?: string }
  | { success: false; message: string };

/**
 * Opens an operation-bound step-up challenge for a sensitive settings action (#1380 §D.2).
 */
export async function createStepUpChallengeAction(
  binding: StepUpOperationBinding,
): Promise<CreateStepUpChallengeResult> {
  try {
    if (!binding.operationType.trim() || !binding.targetReference.trim() || !binding.payloadHash.trim()) {
      return { success: false, message: 'A step-up operation binding is required.' };
    }

    const authStepUp = getStepUpModule();
    const result = await authStepUp.postAuthStepUpChallenges({
      operationType: binding.operationType.trim(),
      targetReference: binding.targetReference.trim(),
      payloadHash: binding.payloadHash.trim(),
    });

    if (!result.ok || !result.data.challengeId) {
      return {
        success: false,
        message: result.ok
          ? 'The verification challenge was not created.'
          : result.error.message || 'The verification challenge was not created.',
      };
    }

    return {
      success: true,
      challengeId: result.data.challengeId,
      expiresAt: result.data.expiresAt,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'The verification challenge was not created.',
    };
  }
}

/**
 * Requests a one-time six-digit email code bound to an existing step-up challenge (#1380 §D.2).
 */
export async function sendStepUpEmailCodeAction(
  challengeId: string,
): Promise<SendStepUpEmailCodeResult> {
  try {
    if (!challengeId.trim()) {
      return { success: false, message: 'A verification challenge is required.' };
    }

    const authStepUp = getStepUpModule();
    const result = await authStepUp.postAuthStepUpChallengesSendEmailCode(challengeId.trim());

    if (!result.ok) {
      const retryAfter = getRetryAfter(result.error);
      return {
        success: false,
        message: result.error.message || 'The verification code could not be sent.',
        ...(retryAfter ? { retryAfterSeconds: retryAfter } : {}),
      };
    }

    if (!result.data.emailMasked) {
      return { success: false, message: 'The verification code could not be sent.' };
    }

    return {
      success: true,
      emailMasked: result.data.emailMasked,
      expiresInSeconds: result.data.expiresInSeconds,
      retryAfterSeconds: STEP_UP_EMAIL_CODE_RESEND_WINDOW_SECONDS,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'The verification code could not be sent.',
    };
  }
}

/**
 * Verifies a step-up challenge with an enrolled factor (`Email`, `Totp`, or `BackupCode`)
 * and returns the single-use opaque receipt (#1380 §D.2).
 */
export async function verifyStepUpChallengeAction(input: {
  challengeId: string;
  method: StepUpMethod;
  evidence: string;
}): Promise<VerifyStepUpChallengeResult> {
  try {
    const challengeId = input.challengeId.trim();
    const evidence = input.evidence.trim();
    if (!challengeId || !evidence) {
      return { success: false, message: 'Challenge and verification code are required.' };
    }

    const authStepUp = getStepUpModule();
    const result = await authStepUp.postAuthStepUpChallengesVerify(challengeId, {
      method: input.method,
      evidence,
    });

    if (!result.ok || !result.data.receipt) {
      return {
        success: false,
        message: result.ok
          ? 'Verification did not produce a receipt.'
          : result.error.message || 'Verification failed.',
      };
    }

    return {
      success: true,
      receipt: result.data.receipt,
      expiresAt: result.data.expiresAt,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Verification failed.',
    };
  }
}
