'use server';

import { verifyTurnstileToken } from '@/lib/antibot/turnstile';
import { forwardedIpHeaders } from '@/lib/server/forwarded-headers';
import { createServerClient } from '@game-guild/client';

type ContactLeadInput = {
    name: string;
    email: string;
    company?: string;
    topic: string;
    message: string;
    pagePath?: string;
    locale?: string;
    turnstileToken?: string | null;
};

type ActionResult = { success: true; message: string } | { success: false; error: string };

function getApiUrl(): string {
    return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080').replace(/\/$/, '');
}

function getFirstProblemDetailError(payload: unknown): string | null {
    if (!payload || typeof payload !== 'object') {
        return null;
    }

    const candidate = payload as {
        title?: unknown;
        detail?: unknown;
        error?: unknown;
        errors?: Record<string, unknown>;
    };

    if (candidate.errors && typeof candidate.errors === 'object') {
        for (const value of Object.values(candidate.errors)) {
            if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'string') {
                return value[0];
            }
        }
    }

    if (typeof candidate.detail === 'string' && candidate.detail.trim().length > 0) {
        return candidate.detail;
    }

    if (typeof candidate.title === 'string' && candidate.title.trim().length > 0) {
        return candidate.title;
    }

    if (typeof candidate.error === 'string' && candidate.error.trim().length > 0) {
        return candidate.error;
    }

    return null;
}

async function postLead(body: Record<string, string | undefined>) {
    const result = await createServerClient({ baseUrl: getApiUrl() }).request<unknown>({
        method: 'POST',
        path: '/v1/marketing/leads',
        headers: await forwardedIpHeaders(),
        body,
        cache: 'no-store',
    });
    // Response-shaped wrapper keeps the fetch-era callers until they migrate.
    return result.ok
        ? Response.json(result.data ?? {})
        : new Response(
              JSON.stringify(result.error.metadata?.problem ?? { error: result.error.message }),
              {
                  status: result.error.status >= 400 && result.error.status <= 599 ? result.error.status : 502,
                  headers: { 'content-type': 'application/json' },
              },
          );
}

export async function subscribeNewsletterAction(input: { email: string; locale: string; turnstileToken: string | null }): Promise<'success' | 'invalid' | 'error'> {
    const email = typeof input?.email === 'string' ? input.email.trim() : '';
    if (!email || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'invalid';
    const locale = input.locale === 'pt-BR' ? 'pt-BR' : 'en-US';
    try {
        const verification = await verifyTurnstileToken(input.turnstileToken);
        if (!verification.success) return 'error';
        const response = await postLead({
            source: 'newsletter',
            email,
            locale,
            pagePath: locale === 'pt-BR' ? '/pt-BR' : '/',
        });
        return response.ok ? 'success' : 'error';
    } catch {
        return 'error';
    }
}

export async function submitContactLeadAction(input: ContactLeadInput): Promise<ActionResult> {
    const verification = await verifyTurnstileToken(input.turnstileToken);
    if (!verification.success) {
        return { success: false, error: 'Bot check failed. Please refresh and try again.' };
    }

    if (!input.name?.trim()) {
        return { success: false, error: 'Name is required.' };
    }

    if (!input.email?.trim()) {
        return { success: false, error: 'Email is required.' };
    }

    if (!input.topic?.trim()) {
        return { success: false, error: 'Topic is required.' };
    }

    if (!input.message?.trim() || input.message.trim().length < 10) {
        return { success: false, error: 'Message must be at least 10 characters.' };
    }

    try {
        // The generated client replaces develop's hand-rolled postLead for the
        // contact surface; subscribeNewsletterAction still uses postLead below.
        const result = await createServerClient({ baseUrl: getApiUrl() }).request<unknown>({
            method: 'POST',
            path: '/v1/marketing/leads',
            headers: await forwardedIpHeaders(),
            body: {
                source: 'contact',
                name: input.name.trim(),
                email: input.email.trim(),
                company: input.company?.trim() || undefined,
                topic: input.topic.trim(),
                message: input.message.trim(),
                pagePath: input.pagePath,
                locale: input.locale,
            },
            cache: 'no-store',
        });

        if (!result.ok) {
            return {
                success: false,
                error: getFirstProblemDetailError(result.error.metadata?.problem) || 'Failed to submit your message. Please try again.',
            };
        }

        return {
            success: true,
            message: 'Your message has been sent. We will get back to you soon.',
        };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to submit your message. Please try again.',
        };
    }
}