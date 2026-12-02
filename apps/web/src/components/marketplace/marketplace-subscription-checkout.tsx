'use client';

import { CurrencyPriceDisplay } from '@/components/currency/currency-price-display';
import { StripeSubscriptionSetupElement } from '@/components/economy/stripe-subscription-setup-element';
import { Link } from '@/i18n/navigation';
import {
  startSubscriptionCheckoutAction,
  type StartSubscriptionCheckoutActionResult,
} from '@/lib/economy/subscription-checkout-actions';
import { Badge } from '@game-guild/ui/components/badge';
import { Button } from '@game-guild/ui/components/button';
import { Input } from '@game-guild/ui/components/input';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export interface MarketplaceSubscriptionTierOption {
  id: string;
  subscriptionPlanId: string | null;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  billingInterval: 'Monthly' | 'Quarterly' | 'SemiAnnually' | 'Annually';
  trialPeriodDays: number;
  isDefault: boolean;
  planFamily: string | null;
}

interface PendingCardSetup {
  subscriptionId: string;
  tenantId: string;
  clientSecret: string;
  isTrial: boolean;
}

interface CompletedCheckout {
  subscriptionId: string;
  isTrial: boolean;
}

export function MarketplaceSubscriptionCheckout({
  locale,
  plans,
  productId,
  stripePublishableKey,
}: {
  locale: string;
  plans: MarketplaceSubscriptionTierOption[];
  productId: string;
  stripePublishableKey: string | null;
}) {
  const tEconomy = useTranslations('economy');
  const tMarket = useTranslations('marketplace');
  const defaultPlan = plans.find((plan) => plan.isDefault) ?? plans[0] ?? null;
  const [selectedTierId, setSelectedTierId] = useState<string>(defaultPlan?.id ?? '');
  const [promoCode, setPromoCode] = useState('');
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [cardSetup, setCardSetup] = useState<PendingCardSetup | null>(null);
  const [completed, setCompleted] = useState<CompletedCheckout | null>(null);

  const selectedTier = plans.find((plan) => plan.id === selectedTierId) ?? defaultPlan;

  if (!selectedTier) {
    return (
      <p className="text-sm text-muted-foreground">
        {tMarket('subscriptionPlansUnavailable')}
      </p>
    );
  }

  const isFreeNoTrial = selectedTier.price <= 0 && selectedTier.trialPeriodDays === 0;
  const actionLabel = isFreeNoTrial
    ? tEconomy('subscriptions.checkout.activateFree')
    : selectedTier.trialPeriodDays > 0
      ? tEconomy('subscriptions.checkout.startTrial')
      : tEconomy('subscriptions.checkout.subscribe');

  async function handleStartCheckout() {
    if (!selectedTier?.subscriptionPlanId) {
      setFeedback(tMarket('subscriptionPlansUnavailable'));
      return;
    }

    setPending(true);
    setFeedback(null);
    setCardSetup(null);
    setCompleted(null);

    const result: StartSubscriptionCheckoutActionResult = await startSubscriptionCheckoutAction({
      planId: selectedTier.subscriptionPlanId,
      billingCycle: selectedTier.billingInterval,
      promoCode,
      productId,
    });
    setPending(false);

    if (!result.success || !result.checkout) {
      setFeedback(result.detail ?? tEconomy(`subscriptions.checkout.outcomes.${result.outcome}`));
      return;
    }

    const checkout = result.checkout;
    const subscriptionId = checkout.subscriptionId ?? '';
    const requiresPaymentMethod = checkout.requiresPaymentMethod ?? false;
    const isTrial = checkout.isTrial ?? false;
    if (!requiresPaymentMethod) {
      setCompleted({ subscriptionId, isTrial: false });
      return;
    }

    if (!stripePublishableKey || !checkout.clientSecret || !result.tenantId) {
      setFeedback(tEconomy('subscriptions.checkout.stripeUnavailable'));
      return;
    }

    setCardSetup({
      subscriptionId,
      tenantId: result.tenantId,
      clientSecret: checkout.clientSecret,
      isTrial,
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2" role="radiogroup" aria-label={tMarket('subscriptionPlans')}>
        {plans.map((tier) => {
          const isSelected = tier.id === selectedTier.id;
          return (
            <button
              key={tier.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                setSelectedTierId(tier.id);
                setFeedback(null);
                setCardSetup(null);
              }}
              className={`w-full rounded-lg border p-3 text-left transition-colors ${
                isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{tier.name}</span>
                <Badge variant="outline">{tier.billingInterval}</Badge>
              </div>
              <div className="mt-1 flex flex-col gap-0.5 text-sm">
                <span className="font-semibold">
                  {tier.price <= 0
                    ? tEconomy('subscriptions.checkout.freeLabel')
                    : `${tier.price} ${tier.currency}`}
                </span>
                {tier.price > 0 ? (
                  <CurrencyPriceDisplay amount={tier.price} currency={tier.currency} />
                ) : null}
              </div>
              {tier.description ? (
                <p className="mt-1 text-xs text-muted-foreground">{tier.description}</p>
              ) : null}
              {tier.trialPeriodDays > 0 ? (
                <div className="mt-2">
                  <Badge variant="secondary">
                    {tEconomy('subscriptions.checkout.trialBadge', { days: String(tier.trialPeriodDays) })}
                  </Badge>
                </div>
              ) : null}
            </button>
          );
        })}
      </div>

      <label className="flex flex-col gap-1 text-sm">
        <span>{tEconomy('subscriptions.checkout.promoCode')}</span>
        <Input
          value={promoCode}
          onChange={(event) => setPromoCode(event.target.value)}
          placeholder={tEconomy('subscriptions.checkout.promoPlaceholder')}
        />
      </label>

      {feedback ? (
        <p role="alert" className="text-sm text-destructive">{feedback}</p>
      ) : null}

      {completed ? (
        <div role="status" className="flex flex-col gap-2 rounded-lg border p-3 text-sm">
          <span>
            {completed.isTrial
              ? tEconomy('subscriptions.checkout.trialDone')
              : tEconomy('subscriptions.checkout.activeDone')}
          </span>
          <Link className="underline" href={`/workspace/economy/subscriptions/${completed.subscriptionId}`}>
            {tEconomy('subscriptions.checkout.viewSubscription')}
          </Link>
        </div>
      ) : null}

      {cardSetup && stripePublishableKey ? (
        <StripeSubscriptionSetupElement
          clientSecret={cardSetup.clientSecret}
          isTrial={cardSetup.isTrial}
          locale={locale}
          publishableKey={stripePublishableKey}
          subscriptionId={cardSetup.subscriptionId}
          tenantId={cardSetup.tenantId}
          onCompleted={(subscriptionId) => {
            const wasTrial = cardSetup.isTrial;
            setCardSetup(null);
            setCompleted({ subscriptionId, isTrial: wasTrial });
          }}
        />
      ) : (
        <Button
          type="button"
          className="w-full"
          disabled={pending || !selectedTier.subscriptionPlanId}
          onClick={() => { void handleStartCheckout(); }}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
