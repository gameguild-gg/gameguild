import { auth, getToken } from '@/auth';
import {
  createServerClient,
  GeneratedApi,
  type CommerceSubscriptionsBillingHistoryDto,
  type CommerceSubscriptionsSubscription,
  type CommerceSubscriptionsSubscriptionInvoiceDto,
  type CommerceSubscriptionsSubscriptionStatus,
  type CommerceSubscriptionsSubscriptionUsageDto,
} from '@game-guild/client';
import { cache } from 'react';

function getApiUrl() {
  return process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
}

async function createSubscriptionModules() {
  const session = await auth().catch(() => null);
  const client = createServerClient({
    baseUrl: getApiUrl(),
    auth: { getAccessToken: () => getToken() },
    tenant: {
      getTenantId: () =>
        Promise.resolve(session && typeof session !== 'function' ? (session.tenantId ?? null) : null),
    },
  });

  return {
    billing: new GeneratedApi.CommerceSubscriptionsBillingSubscriptionsModule(client),
    subscriptions: new GeneratedApi.CommerceSubscriptionsModule(client),
  };
}

type Read<T> = { ok: true; data: T } | { ok: false; error: { message?: string | null } };

// The generated client answers an HTTP failure as a failed read, but throws when a
// response does not match its schema. The page shows the reason for either, instead
// of failing whole or showing an empty list as if nothing were there.
async function read<T>(load: () => Promise<Read<T>>): Promise<Read<T>> {
  try {
    return await load();
  } catch (error) {
    return { ok: false, error: { message: error instanceof Error ? error.message : 'unavailable' } };
  }
}

function resultIssue(label: string, result: Read<unknown>) {
  return result.ok ? null : `${label}: ${result.error?.message || 'unavailable'}`;
}

const EXPIRING_WINDOW_DAYS = 30;

/** A subscription as the workspace lists it: the plan's name, and whether it ends soon. */
export interface EconomySubscriptionRow {
  id: string;
  planName: string;
  status: CommerceSubscriptionsSubscriptionStatus;
  amount: number | null;
  currency: string | null;
  billingCycle: string;
  nextBillingDate: string | null;
  endDate: string | null;
  autoRenew: boolean;
  isExpiring: boolean;
}

export interface EconomySubscriptionsData {
  issue: string | null;
  subscriptions: EconomySubscriptionRow[];
}

function toRow(subscription: CommerceSubscriptionsSubscription, now: number): EconomySubscriptionRow | null {
  if (!subscription.id) return null;
  const endsAt = subscription.endDate ? Date.parse(subscription.endDate) : Number.NaN;
  return {
    id: subscription.id,
    planName: subscription.plan?.name || subscription.planId || '',
    status: subscription.status || 'PendingActivation',
    amount: subscription.amount?.amount ?? null,
    currency: subscription.amount?.currency ?? null,
    billingCycle: subscription.billingCycle || '',
    nextBillingDate: subscription.nextBillingDate ?? null,
    endDate: subscription.endDate ?? null,
    autoRenew: subscription.autoRenew ?? false,
    // The same rule the server's expiring query applies: active, with an end date inside the window.
    isExpiring:
      subscription.status === 'Active' &&
      subscription.endDate != null &&
      !Number.isNaN(endsAt) &&
      endsAt > now &&
      endsAt - now <= EXPIRING_WINDOW_DAYS * 24 * 60 * 60 * 1000,
  };
}

export const getEconomySubscriptionsData = cache(async (): Promise<EconomySubscriptionsData> => {
  const { billing } = await createSubscriptionModules();
  const result = await read(() => billing.getBillingSubscriptions({ page: 1, pageSize: 50 }));
  const now = Date.now();
  return {
    subscriptions: result.ok ? (result.data.items ?? []).map((item) => toRow(item, now)).filter(notNull) : [],
    issue: resultIssue('Subscriptions', result),
  };
});

function notNull<T>(value: T | null): value is T {
  return value !== null;
}

export interface EconomySubscriptionDetailData {
  subscription: CommerceSubscriptionsSubscription | null;
  invoices: CommerceSubscriptionsSubscriptionInvoiceDto[];
  history: CommerceSubscriptionsBillingHistoryDto[];
  usage: CommerceSubscriptionsSubscriptionUsageDto | null;
  issue: string | null;
}

export const getEconomySubscriptionDetailData = cache(async (subscriptionId: string): Promise<EconomySubscriptionDetailData> => {
  const id = subscriptionId.trim();
  if (!id) return { subscription: null, invoices: [], history: [], usage: null, issue: null };

  const { billing, subscriptions } = await createSubscriptionModules();
  // The by-id read answers only for the caller's tenant, so nothing else is read without it.
  const detail = await read(() => billing.getBillingSubscriptionById(id));
  if (!detail.ok) return { subscription: null, invoices: [], history: [], usage: null, issue: resultIssue('Subscription', detail) };

  const [invoices, history, usage] = await Promise.all([
    read(() => subscriptions.getSubscriptionsInvoices(id, { page: 1, pageSize: 50 })),
    read(() => subscriptions.getSubscriptionsBillingHistory(id)),
    read(() => subscriptions.getSubscriptionsUsage(id)),
  ]);
  const issues = [
    resultIssue('Invoices', invoices),
    resultIssue('Billing history', history),
    resultIssue('Usage', usage),
  ].filter((issue): issue is string => issue !== null);

  return {
    subscription: detail.data,
    invoices: invoices.ok ? (invoices.data.items ?? []) : [],
    history: history.ok ? history.data : [],
    usage: usage.ok ? usage.data : null,
    issue: issues.length ? issues.join(' · ') : null,
  };
});
