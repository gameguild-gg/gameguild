'use client';

import type {
  CommerceSubscriptionsSubscription,
  CommerceSubscriptionsSubscriptionInvoiceDto,
  CommerceSubscriptionsSubscriptionStatus,
} from '@game-guild/client';
import {
  cancelSubscriptionAction,
  pauseSubscriptionAction,
  resumeSubscriptionAction,
  retryInvoicePaymentAction,
  setSubscriptionAutoRenewAction,
  type SubscriptionActionResult,
} from '@/lib/economy/subscription-actions';
import { isPaymentSuspension, subscriptionSuspensionReason } from '@/lib/economy/subscription-state';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@game-guild/ui/components/alert-dialog';
import { Alert, AlertDescription, AlertTitle } from '@game-guild/ui/components/alert';
import { Button } from '@game-guild/ui/components/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@game-guild/ui/components/card';
import { Label } from '@game-guild/ui/components/label';
import { Switch } from '@game-guild/ui/components/switch';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useId, useState, useTransition } from 'react';
import { formatEconomyDate, formatEconomyMoney } from './economy-ui';

type Translate = (key: string) => string;

// Automatic renewal can be switched where it still means something: once the subscription
// is suspended, resuming restores the preference recorded before the suspension.
const RENEWABLE = new Set<CommerceSubscriptionsSubscriptionStatus>(['Active', 'Trialing', 'PendingActivation', 'PastDue']);

// An invoice the server lets its buyer pay again.
const OPEN_INVOICE = new Set(['Open', 'PastDue']);

const CALL_FAILED: SubscriptionActionResult = { success: false, outcome: 'failed', detail: null };

/**
 * Which actions the page offers, from the subscription's state and its invoices. Two of
 * them are withheld on purpose, and both for the same reason (#1429): the server lets a
 * suspended subscription return to Active without a payment, so resuming is offered only
 * for a suspension the buyer asked for and only while nothing is owed, and pausing only
 * while the subscription is Active, since a paused overdue subscription would resume paid.
 */
export function subscriptionCapabilities(
  subscription: CommerceSubscriptionsSubscription,
  invoices: CommerceSubscriptionsSubscriptionInvoiceDto[],
) {
  const status = subscription.status ?? 'PendingActivation';
  const owed = invoices.some((invoice) => OPEN_INVOICE.has(invoice.status ?? ''));
  return {
    canAutoRenew: RENEWABLE.has(status),
    canPause: status === 'Active',
    canResume: status === 'Suspended' && !owed && !isPaymentSuspension(subscriptionSuspensionReason(subscription.metadata)),
    canCancel: status !== 'Cancelled' && status !== 'Expired',
    settleFirst: status === 'Suspended' && owed,
    ended: status === 'Cancelled' || status === 'Expired' ? status.toLowerCase() : null,
  };
}

/**
 * What the buyer can do about one subscription (#1298 J3): renew it automatically or
 * stop, pause, resume, cancel, and pay an outstanding invoice. Each action names what it
 * does before it is taken, because two of them end access at once.
 */
export function EconomySubscriptionActions({
  subscription,
  invoices,
}: {
  subscription: CommerceSubscriptionsSubscription;
  invoices: CommerceSubscriptionsSubscriptionInvoiceDto[];
}) {
  const t = useTranslations('economy');
  const router = useRouter();
  const renewId = useId();
  const [result, setResult] = useState<SubscriptionActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const subscriptionId = subscription.id ?? '';
  const capabilities = subscriptionCapabilities(subscription, invoices);
  // Each owed invoice with the id the retry needs: one without an id cannot be paid from here.
  const owed = invoices.flatMap((invoice) =>
    invoice.id && OPEN_INVOICE.has(invoice.status ?? '') ? [{ id: invoice.id, invoice }] : []);

  function run(action: () => Promise<SubscriptionActionResult>) {
    // A notice belongs to the action it reports: the previous one goes before the next starts.
    setResult(null);
    startTransition(async () => {
      // The action reports its own failures; a call that never reached it must not leave the page silent either.
      const next = await action().catch(() => CALL_FAILED);
      setResult(next);
      if (next.success) router.refresh();
    });
  }

  const canChange = capabilities.canAutoRenew || capabilities.canPause || capabilities.canResume || capabilities.canCancel;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('subscriptions.actions.title')}</CardTitle>
        <CardDescription>{t('subscriptions.actions.description')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <OutcomeNotice result={result} t={t} />
        {capabilities.ended ? <p className="text-sm text-muted-foreground">{t(`subscriptions.actions.ended.${capabilities.ended}`)}</p> : null}
        {capabilities.settleFirst ? <p className="text-sm text-muted-foreground">{t('subscriptions.actions.settleFirst')}</p> : null}
        {canChange ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {capabilities.canAutoRenew ? (
              <li className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <Label htmlFor={renewId}>{t('subscriptions.actions.autoRenew')}</Label>
                <Switch
                  checked={subscription.autoRenew ?? false}
                  disabled={pending}
                  id={renewId}
                  onCheckedChange={(checked) => run(() => setSubscriptionAutoRenewAction(subscriptionId, checked))}
                />
              </li>
            ) : null}
            {capabilities.canPause ? (
              <li>
                <ConfirmAction
                  confirmLabel={t('subscriptions.actions.pauseConfirm')}
                  description={t('subscriptions.actions.pauseBody')}
                  disabled={pending}
                  keepLabel={t('subscriptions.actions.keep')}
                  label={t('subscriptions.actions.pause')}
                  onConfirm={() => run(() => pauseSubscriptionAction(subscriptionId))}
                  title={t('subscriptions.actions.pauseTitle')}
                />
              </li>
            ) : null}
            {capabilities.canResume ? (
              <li>
                <Button disabled={pending} onClick={() => run(() => resumeSubscriptionAction(subscriptionId))} type="button">
                  {t('subscriptions.actions.resume')}
                </Button>
              </li>
            ) : null}
            {/* Every state in which anything above is offered can also be cancelled (pinned per state in the tests). */}
            <li>
              <ConfirmAction
                confirmLabel={t('subscriptions.actions.cancelConfirm')}
                destructive
                description={t('subscriptions.actions.cancelBody')}
                disabled={pending}
                keepLabel={t('subscriptions.actions.keep')}
                label={t('subscriptions.actions.cancel')}
                onConfirm={() => run(() => cancelSubscriptionAction(subscriptionId))}
                title={t('subscriptions.actions.cancelTitle')}
              />
            </li>
          </ul>
        ) : null}
        {/* A debt outlives the subscription: an invoice left open by a cancelled or expired one can still be paid. */}
        {owed.length > 0 ? (
          <div className="grid gap-2">
            <p className="text-sm font-medium">{t('subscriptions.actions.retryTitle')}</p>
            <p className="text-sm text-muted-foreground">{t('subscriptions.actions.retryHint')}</p>
            <ul className="grid gap-2">
              {owed.map(({ id, invoice }) => (
                <li key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
                  <span>
                    {invoice.invoiceNumber || id} · {formatEconomyMoney(invoice.amount, invoice.currency)} ·{' '}
                    {t('subscriptions.due')} {formatEconomyDate(invoice.dueDate)}
                  </span>
                  <Button
                    disabled={pending}
                    onClick={() => run(() => retryInvoicePaymentAction(id))}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {t('subscriptions.actions.retry')}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

// An action that ends or stops access asks first, and says exactly what it does.
function ConfirmAction({
  confirmLabel,
  destructive = false,
  description,
  disabled,
  keepLabel,
  label,
  onConfirm,
  title,
}: {
  confirmLabel: string;
  destructive?: boolean;
  description: string;
  disabled: boolean;
  keepLabel: string;
  label: string;
  onConfirm: () => void;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog onOpenChange={setOpen} open={open}>
      <AlertDialogTrigger render={<Button disabled={disabled} type="button" variant={destructive ? 'destructive' : 'outline'} />}>
        {label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={disabled}>{keepLabel}</AlertDialogCancel>
          <AlertDialogAction
            disabled={disabled}
            onClick={() => {
              setOpen(false);
              onConfirm();
            }}
            type="button"
            variant={destructive ? 'destructive' : 'default'}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function OutcomeNotice({ result, t }: { result: SubscriptionActionResult | null; t: Translate }) {
  if (!result) return null;
  return (
    <Alert variant={result.success ? 'default' : 'destructive'}>
      {result.success ? <CheckCircle2 className="size-4" aria-hidden="true" /> : <AlertTriangle className="size-4" aria-hidden="true" />}
      <AlertTitle>{result.success ? t('subscriptions.actions.done') : t('subscriptions.actions.notDone')}</AlertTitle>
      <AlertDescription>
        {t(`subscriptions.actions.outcomes.${result.outcome}`)}
        {result.detail ? ` ${result.detail}` : null}
      </AlertDescription>
    </Alert>
  );
}
