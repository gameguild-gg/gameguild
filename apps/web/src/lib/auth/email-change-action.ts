'use server';

import { getToken } from '@/auth';
import { createServerClient, GeneratedApi, getRetryAfter } from '@game-guild/client';
import { revalidatePath } from 'next/cache';

/**
 * Server actions for the Email card (settings/account): change the sign-in
 * email (#1380, part D.3). A code goes to the new address and a notice to the
 * current one; nothing changes until the code is confirmed.
 *
 * The API answers a refusal as ProblemDetails, so its `detail` is the reason
 * and is shown to the user as written. It never names another account.
 */

const SETTINGS_ACCOUNT_PATH = '/workspace/settings/account';

export type EmailChangeActionStatus =
  /** The request went through: a code was sent, or the change was confirmed. */
  | 'sent'
  | 'confirmed'
  /** 400 — wrong password, same address, no password on the account, or a wrong code. */
  | 'refused'
  /** 409 — the address belongs to another account. */
  | 'inUse'
  /** 429 — a code was sent recently. */
  | 'throttled'
  /** 401 — no session, or the token is no longer valid. */
  | 'unauthorized'
  | 'error';

export interface EmailChangeRequestResult {
  success: boolean;
  status: EmailChangeActionStatus;
  emailMasked?: string;
  expiresInSeconds?: number;
  retryAfterSeconds?: number;
  message?: string;
}

export interface EmailChangeConfirmResult {
  success: boolean;
  status: EmailChangeActionStatus;
  emailMasked?: string;
  message?: string;
}

export interface EmailChangeActionInput {
  newEmail: string;
  currentPassword: string;
}

function getApiClient() {
  const apiUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:8080';
  return createServerClient({
    baseUrl: apiUrl,
    auth: { getAccessToken: () => getToken() },
  });
}

/** The reason the API gives, when it gives one; the status decides the rest. */
function refusal(error: { status: number; detail?: string }): EmailChangeActionStatus {
  switch (error.status) {
    case 400:
      return 'refused';
    case 409:
      return 'inUse';
    case 401:
      return 'unauthorized';
    default:
      return 'error';
  }
}

export async function requestEmailChangeAction(
  input: EmailChangeActionInput,
): Promise<EmailChangeRequestResult> {
  const authModule = new GeneratedApi.AuthModule(getApiClient());
  const result = await authModule.postAuthEmailChange({
    newEmail: input.newEmail,
    currentPassword: input.currentPassword,
  });

  if (!result.ok) {
    const throttled = result.error.status === 429;
    const retryAfterSeconds = getRetryAfter(result.error);
    return {
      success: false,
      status: throttled ? 'throttled' : refusal(result.error),
      ...(retryAfterSeconds ? { retryAfterSeconds } : {}),
      ...(result.error.detail ? { message: result.error.detail } : {}),
    };
  }

  // The API always masks the destination it sent to. Without one, nothing is
  // provably sent, and the user must not be told to wait for a code.
  const emailMasked = result.data.emailMasked;
  if (!emailMasked) {
    return { success: false, status: 'error' };
  }

  return {
    success: true,
    status: 'sent',
    emailMasked,
    expiresInSeconds: result.data.expiresInSeconds,
    retryAfterSeconds: result.data.retryAfterSeconds,
  };
}

export async function confirmEmailChangeAction(code: string): Promise<EmailChangeConfirmResult> {
  const authModule = new GeneratedApi.AuthModule(getApiClient());
  const result = await authModule.postAuthEmailChangeConfirm({ code: code.trim() });

  if (!result.ok) {
    return {
      success: false,
      status: refusal(result.error),
      ...(result.error.detail ? { message: result.error.detail } : {}),
    };
  }

  const emailMasked = result.data.emailMasked;
  if (!emailMasked) {
    return { success: false, status: 'error' };
  }

  // The page reads the address from the session, which the card refreshes itself.
  revalidatePath(SETTINGS_ACCOUNT_PATH);
  return { success: true, status: 'confirmed', emailMasked };
}
