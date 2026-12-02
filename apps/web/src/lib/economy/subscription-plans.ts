import { GeneratedApi } from '@game-guild/client';
import {
  createSubscriptionClient,
  getEconomySubscriptionsData,
  SIGN_IN_REQUIRED,
} from './subscriptions';

export interface SubscriptionPlanOption {
  id: string;
  name: string;
  description: string | null;
  currency: string;
  monthlyPrice: number;
  annualPrice: number | null;
  trialPeriodDays: number;
  planFamily: string | null;
  effectiveFamilyKey: string;
  isFree: boolean;
  isCustomQuote: boolean;
  blockedByActiveFamily: boolean;
}

export interface SubscriptionPlansCheckoutData {
  issue: string | null;
  plans: SubscriptionPlanOption[];
  stripePublishableKey: string | null;
}

interface RawPlan {
  id?: string;
  name?: string;
  description?: string | null;
  currency?: string;
  monthlyPriceInCents?: number;
  annualPriceInCents?: number | null;
  trialPeriodDays?: number;
  planFamily?: string | null;
  type?: string | number;
  isActive?: boolean;
}

const BLOCKING_STATUSES = new Set(['Active', 'Trialing', 'PastDue', 'Suspended']);

function familyKey(id: string, planFamily: string | null | undefined): string {
  const normalized = planFamily?.trim().toLowerCase();
  return normalized || id.replaceAll('-', '').toLowerCase();
}

function extractRawPlans(data: unknown): RawPlan[] {
  if (Array.isArray(data)) return data as RawPlan[];
  if (data && typeof data === 'object' && Array.isArray((data as { items?: unknown }).items)) {
    return (data as { items: RawPlan[] }).items;
  }
  return [];
}

export async function getSubscriptionPlansCheckoutData(): Promise<SubscriptionPlansCheckoutData> {
  const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || null;
  const client = await createSubscriptionClient();
  if (!client) {
    return { issue: SIGN_IN_REQUIRED, plans: [], stripePublishableKey };
  }

  const plansModule = new GeneratedApi.CommerceSubscriptionsPlansModule(client);
  const [plansResult, subsData] = await Promise.all([
    plansModule.getSubscriptionPlansForGetSubscriptionPlans({ activeOnly: true }).catch((error: unknown) => ({
      ok: false as const,
      error: { message: error instanceof Error ? error.message : 'unavailable' },
    })),
    getEconomySubscriptionsData(),
  ]);

  if (!plansResult.ok) {
    return {
      issue: `Plans: ${plansResult.error.message || 'unavailable'}`,
      plans: [],
      stripePublishableKey,
    };
  }

  const rawPlans = extractRawPlans(plansResult.data).filter((plan) => plan.id !== undefined && plan.isActive !== false);
  const planFamilyByPlanId = new Map<string, string>();
  for (const plan of rawPlans) {
    planFamilyByPlanId.set(plan.id!, familyKey(plan.id!, plan.planFamily));
  }

  const blockedFamilies = new Set<string>();
  for (const sub of subsData.subscriptions) {
    if (!BLOCKING_STATUSES.has(sub.status) || !sub.planId) continue;
    blockedFamilies.add(planFamilyByPlanId.get(sub.planId) ?? familyKey(sub.planId, null));
  }

  const plans: SubscriptionPlanOption[] = rawPlans.map((plan) => {
    const id = plan.id!;
    const monthlyCents = plan.monthlyPriceInCents ?? 0;
    const isCustomQuote = monthlyCents < 0;
    const isFree = !isCustomQuote && (plan.type === 'Free' || plan.type === 0 || monthlyCents === 0);
    const effectiveFamilyKey = familyKey(id, plan.planFamily);
    const monthlyPrice = isCustomQuote ? 0 : monthlyCents / 100;
    const annualPrice = plan.annualPriceInCents != null && plan.annualPriceInCents >= 0
      ? plan.annualPriceInCents / 100
      : (isCustomQuote ? null : Math.round(monthlyPrice * 12 * 100) / 100);
    return {
      id,
      name: plan.name || id,
      description: plan.description ?? null,
      currency: plan.currency || 'USD',
      monthlyPrice,
      annualPrice,
      trialPeriodDays: plan.trialPeriodDays ?? 0,
      planFamily: plan.planFamily?.trim() || null,
      effectiveFamilyKey,
      isFree,
      isCustomQuote,
      blockedByActiveFamily: blockedFamilies.has(effectiveFamilyKey),
    };
  });

  return {
    issue: subsData.issue,
    plans,
    stripePublishableKey,
  };
}
