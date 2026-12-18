'use client';

import {
  completeSubscriptionCheckoutAction,
  type CompleteSubscriptionCheckoutActionResult,
} from '@/lib/economy/subscription-checkout-actions';
import { Button } from '@game-guild/ui/components/button';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useTranslations } from 'next-intl';
import { useMemo, useState, type FormEvent } from 'react';

function StripeSubscriptionSetupForm({
  isTrial,
  locale,
  onCompleted,
  subscriptionId,
}: {
  isTrial: boolean;
  locale: string;
  onCompleted: (subscriptionId: string) => void;
  subscriptionId: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const t = useTranslations('economy');
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!stripe || !elements) return;
    setPending(true);
    setErrorMessage(null);
    try {
      // shortcut: a confirmSetup redirect ('if_required' should prevent it) would still be surfaced as an error.
      const confirmation = await stripe.confirmSetup({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/${locale}/workspace/economy/subscriptions/${subscriptionId}`,
        },
        redirect: 'if_required',
      });

      if (confirmation.error) {
        setErrorMessage(confirmation.error.message ?? t('subscriptions.checkout.cardConfirmationFailed'));
        return;
      }

      const paymentMethod = confirmation.setupIntent?.payment_method;
      const paymentMethodId = typeof paymentMethod === 'string' ? paymentMethod : (paymentMethod?.id ?? '');
      if (!paymentMethodId) {
        setErrorMessage(t('subscriptions.checkout.cardConfirmationFailed'));
        return;
      }

      const result: CompleteSubscriptionCheckoutActionResult = await completeSubscriptionCheckoutAction({
        subscriptionId,
        paymentMethodId,
      });
      if (!result.success) {
        setErrorMessage(result.detail ?? t(`subscriptions.checkout.outcomes.${result.outcome}`));
        return;
      }

      onCompleted(subscriptionId);
    } catch {
      setErrorMessage(t('subscriptions.checkout.cardConfirmationFailed'));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={(event) => { void submit(event); }} className="space-y-4 rounded-lg border p-4">
      <PaymentElement />
      <Button type="submit" disabled={!stripe || !elements || pending}>
        {isTrial ? t('subscriptions.checkout.confirmTrial') : t('subscriptions.checkout.confirmCard')}
      </Button>
      {errorMessage ? (
        <p role="alert" className="text-sm text-destructive">{errorMessage}</p>
      ) : null}
    </form>
  );
}

export function StripeSubscriptionSetupElement({
  clientSecret,
  isTrial,
  locale,
  onCompleted,
  publishableKey,
  subscriptionId,
}: {
  clientSecret: string;
  isTrial: boolean;
  locale: string;
  onCompleted: (subscriptionId: string) => void;
  publishableKey: string;
  subscriptionId: string;
}) {
  const stripe = useMemo(() => loadStripe(publishableKey), [publishableKey]);
  return (
    <Elements stripe={stripe} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
      <StripeSubscriptionSetupForm
        isTrial={isTrial}
        locale={locale}
        onCompleted={onCompleted}
        subscriptionId={subscriptionId}
      />
    </Elements>
  );
}
