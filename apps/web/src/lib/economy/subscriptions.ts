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

// A client bound to the signed-in user's token and tenant, or null when there is no
// signed-in user: the dashboards layout already sends a visitor away, and a session
// missing here must not turn into an anonymous API call.
export async function createSubscriptionClient() {
  const session = await auth().catch(() => null);
  if (!session || typeof session === 'function' || !session.user?.id) return null;
  return createServerClient({
    baseUrl: getApiUrl(),
    auth: { getAccessToken: () => getToken() },
    tenant: {
      getTenantId: () => Promise.resolve(session.tenantId ?? null),
    },
  });
}

async function createSubscriptionModules() {
  const client = await createSubscriptionClient();
  if (!client) return null;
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

interface Page<T> {
  items?: T[] | null;
  hasNextPage?: boolean;
}

const PAGE_SIZE = 50;
const PAGE_CEILING = 10;
export const SIGN_IN_REQUIRED = 'Sign in to see your subscriptions.';

// Reads page after page up to a ceiling. A page that fails keeps what was read and
// names the failure; the ceiling says so too, so a cut list never passes for complete.
async function readPages<T>(label: string, loadPage: (page: number) => Promise<Read<Page<T>>>): Promise<{ items: T[]; issue: string | null }> {
  const items: T[] = [];
  for (let page = 1; page <= PAGE_CEILING; page += 1) {
    const result = await read(() => loadPage(page));
    if (!result.ok) return { items, issue: resultIssue(label, result) };
    items.push(...(result.data.items ?? []));
    if (!result.data.hasNextPage) return { items, issue: null };
  }
  return { items, issue: `${label}: showing the first ${items.length}` };
}

const EXPIRING_WINDOW_DAYS = 30;

/** A subscription as the workspace lists it: the plan's name, and whether it ends soon. */
export interface EconomySubscriptionRow {
  id: string;
  planId?: string | null;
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
  const planId = subscription.planId || null;
  return {
    id: subscription.id,
    planId,
    planName: subscription.plan?.name || planId || '',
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
  const modules = await createSubscriptionModules();
  if (!modules) return { subscriptions: [], issue: SIGN_IN_REQUIRED };
  const page = await readPages('Subscriptions', (pageNumber) =>
    modules.billing.getBillingSubscriptions({ page: pageNumber, pageSize: PAGE_SIZE }));
  const now = Date.now();
  return {
    subscriptions: page.items.map((item) => toRow(item, now)).filter(notNull),
    issue: page.issue,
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

const NO_DETAIL: EconomySubscriptionDetailData = { subscription: null, invoices: [], history: [], usage: null, issue: null };

export const getEconomySubscriptionDetailData = cache(async (subscriptionId: string): Promise<EconomySubscriptionDetailData> => {
  const id = subscriptionId.trim();
  if (!id) return NO_DETAIL;

  const modules = await createSubscriptionModules();
  if (!modules) return { ...NO_DETAIL, issue: SIGN_IN_REQUIRED };
  const { billing, subscriptions } = modules;
  // The by-id read answers only for the caller's tenant, so nothing else is read without it.
  const detail = await read(() => billing.getBillingSubscriptionById(id));
  if (!detail.ok) return { ...NO_DETAIL, issue: resultIssue('Subscription', detail) };

  const [invoices, history, usage] = await Promise.all([
    readPages('Invoices', (page) => subscriptions.getSubscriptionsInvoices(id, { page, pageSize: PAGE_SIZE })),
    read(() => subscriptions.getSubscriptionsBillingHistory(id)),
    read(() => subscriptions.getSubscriptionsUsage(id)),
  ]);
  const issues = [
    invoices.issue,
    resultIssue('Billing history', history),
    resultIssue('Usage', usage),
  ].filter((issue): issue is string => issue !== null);

  return {
    subscription: detail.data,
    invoices: invoices.items,
    history: history.ok ? history.data : [],
    usage: usage.ok ? usage.data : null,
    issue: issues.length ? issues.join(' · ') : null,
  };
});
