'use client';

import { Link } from '@/i18n/navigation';
import {
  startSubscriptionCheckoutAction,
  type StartSubscriptionCheckoutActionResult,
} from '@/lib/economy/subscription-checkout-actions';
import type {
  SubscriptionPlanOption,
  SubscriptionPlansCheckoutData,
} from '@/lib/economy/subscription-plans';
import { Badge } from '@game-guild/ui/components/badge';
import { Button } from '@game-guild/ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@game-guild/ui/components/card';
import { Input } from '@game-guild/ui/components/input';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { EconomyIssue, EconomyPageHeader, EconomyWorkspace, formatEconomyMoney } from './economy-ui';
import { StripeSubscriptionSetupElement } from './stripe-subscription-setup-element';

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

export function EconomySubscriptionPlansWorkspace({
  data,
  locale,
}: {
  data: SubscriptionPlansCheckoutData;
  locale: string;
}) {
  const t = useTranslations('economy');
  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Annually'>('Monthly');
  const [promoCode, setPromoCode] = useState('');
  const [pendingPlanId, setPendingPlanId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [cardSetup, setCardSetup] = useState<PendingCardSetup | null>(null);
  const [completed, setCompleted] = useState<CompletedCheckout | null>(null);

  async function handleStartCheckout(plan: SubscriptionPlanOption) {
    setPendingPlanId(plan.id);
    setFeedback(null);
    setCardSetup(null);
    setCompleted(null);

    const result: StartSubscriptionCheckoutActionResult = await startSubscriptionCheckoutAction({
      planId: plan.id,
      billingCycle,
      promoCode,
    });
    setPendingPlanId(null);

    if (!result.success || !result.checkout) {
      setFeedback(result.detail ?? t(`subscriptions.checkout.outcomes.${result.outcome}`));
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

    if (!data.stripePublishableKey || !checkout.clientSecret || !result.tenantId) {
      setFeedback(t('subscriptions.checkout.stripeUnavailable'));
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
    <EconomyWorkspace>
      <EconomyPageHeader
        title={t('subscriptions.checkout.title')}
        description={t('subscriptions.checkout.description')}
      />
      <EconomyIssue issue={data.issue} />

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex items-center gap-2" role="group" aria-label={t('subscriptions.checkout.billingCycle')}>
          <Button
            type="button"
            variant={billingCycle === 'Monthly' ? 'default' : 'outline'}
            onClick={() => setBillingCycle('Monthly')}
          >
            {t('subscriptions.checkout.monthly')}
          </Button>
          <Button
            type="button"
            variant={billingCycle === 'Annually' ? 'default' : 'outline'}
            onClick={() => setBillingCycle('Annually')}
          >
            {t('subscriptions.checkout.annually')}
          </Button>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          <span>{t('subscriptions.checkout.promoCode')}</span>
          <Input
            value={promoCode}
            onChange={(event) => setPromoCode(event.target.value)}
            placeholder={t('subscriptions.checkout.promoPlaceholder')}
          />
        </label>
      </div>

      {feedback ? (
        <p role="alert" className="text-sm text-destructive">{feedback}</p>
      ) : null}

      {completed ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-4 text-sm">
          <span>{completed.isTrial ? t('subscriptions.checkout.trialDone') : t('subscriptions.checkout.activeDone')}</span>
          <Link className="underline" href={`/workspace/economy/subscriptions/${completed.subscriptionId}`}>
            {t('subscriptions.checkout.viewSubscription')}
          </Link>
        </div>
      ) : null}

      {cardSetup && data.stripePublishableKey ? (
        <StripeSubscriptionSetupElement
          clientSecret={cardSetup.clientSecret}
          isTrial={cardSetup.isTrial}
          locale={locale}
          publishableKey={data.stripePublishableKey}
          subscriptionId={cardSetup.subscriptionId}
          tenantId={cardSetup.tenantId}
          onCompleted={(subscriptionId) => {
            const wasTrial = cardSetup.isTrial;
            setCardSetup(null);
            setCompleted({ subscriptionId, isTrial: wasTrial });
          }}
        />
      ) : null}

      {data.plans.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('subscriptions.checkout.empty')}</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.plans.map((plan) => {
            const displayAmount = billingCycle === 'Annually' && plan.annualPrice !== null
              ? plan.annualPrice
              : plan.monthlyPrice;
            const actionLabel = plan.isFree && plan.trialPeriodDays === 0
              ? t('subscriptions.checkout.activateFree')
              : plan.trialPeriodDays > 0
                ? t('subscriptions.checkout.startTrial')
                : t('subscriptions.checkout.subscribe');
            return (
              <li key={plan.id}>
                <Card>
                  <CardHeader className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-base">{plan.name}</CardTitle>
                      {plan.planFamily ? (
                        <Badge variant="outline">
                          {t('subscriptions.checkout.familyBadge', { family: plan.planFamily })}
                        </Badge>
                      ) : null}
                    </div>
                    {plan.description ? (
                      <p className="text-sm text-muted-foreground">{plan.description}</p>
                    ) : null}
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold">
                        {plan.isCustomQuote
                          ? t('subscriptions.checkout.outcomes.customQuote')
                          : plan.isFree
                            ? t('subscriptions.checkout.freeLabel')
                            : formatEconomyMoney(displayAmount, plan.currency)}
                      </span>
                      {plan.trialPeriodDays > 0 ? (
                        <Badge variant="secondary">
                          {t('subscriptions.checkout.trialBadge', { days: String(plan.trialPeriodDays) })}
                        </Badge>
                      ) : null}
                      {plan.blockedByActiveFamily ? (
                        <Badge variant="destructive">
                          {t('subscriptions.checkout.alreadyActiveInFamily')}
                        </Badge>
                      ) : null}
                    </div>

                    <Button
                      type="button"
                      disabled={plan.isCustomQuote || plan.blockedByActiveFamily || pendingPlanId === plan.id}
                      onClick={() => { void handleStartCheckout(plan); }}
                    >
                      {actionLabel}
                    </Button>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </EconomyWorkspace>
  );
}
