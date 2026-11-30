'use client';

import type { EconomySubscriptionDetailData } from '@/lib/economy/subscriptions';
import { Link } from '@/i18n/navigation';
import { Alert, AlertDescription, AlertTitle } from '@game-guild/ui/components/alert';
import { Badge } from '@game-guild/ui/components/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@game-guild/ui/components/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@game-guild/ui/components/table';
import { AlertTriangle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import {
  EconomyIssue,
  EconomyPageHeader,
  EconomyWorkspace,
  formatEconomyDate,
  formatEconomyMoney,
  formatEconomyUnits,
  statusVariant,
} from './economy-ui';

// The reasons the payments module writes into a subscription's metadata when it
// suspends one (IPaymentDunningLifecycleService).
const RETRIES_EXHAUSTED = 'payment_retry_exhausted';
const REFUND_ISSUED = 'payment_refund_issued';

type Translate = (key: string) => string;

function suspensionReason(metadata?: string | null): string | null {
  if (!metadata) return null;
  try {
    const parsed: unknown = JSON.parse(metadata);
    if (parsed != null && typeof parsed === 'object' && 'suspensionReason' in parsed) {
      const reason = (parsed as { suspensionReason?: unknown }).suspensionReason;
      return typeof reason === 'string' ? reason : null;
    }
  } catch {
    // Metadata that is not JSON carries no reason.
  }
  return null;
}

/**
 * One subscription (#1298 J3): what it costs, where its period stands, its invoices,
 * billing history and usage. When a payment is overdue or retries ran out, a notice
 * says so in words — the state the billing workspace never showed before.
 */
export function EconomySubscriptionDetailWorkspace({ data }: { data: EconomySubscriptionDetailData }) {
  const t = useTranslations('economy');
  const subscription = data.subscription;
  if (!subscription) return null;

  const status = subscription.status || 'PendingActivation';
  return (
    <EconomyWorkspace>
      <EconomyPageHeader
        badge={t(`subscriptions.statuses.${status}`)}
        description={subscription.plan?.name || subscription.planId}
        title={t('subscriptions.detail')}
      />
      <Link className="text-sm text-muted-foreground underline-offset-4 hover:underline" href="/workspace/economy/subscriptions">
        {t('subscriptions.title')}
      </Link>
      <DunningNotice reason={suspensionReason(subscription.metadata)} status={status} t={t} />
      <EconomyIssue issue={data.issue} />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Fact label={t('subscriptions.amount')}>
          {formatEconomyMoney(subscription.amount?.amount, subscription.amount?.currency)}
          {subscription.billingCycle ? ` · ${subscription.billingCycle}` : ''}
        </Fact>
        <Fact label={t('subscriptions.currentPeriod')}>
          {formatEconomyDate(subscription.currentPeriodStart)} – {formatEconomyDate(subscription.currentPeriodEnd)}
        </Fact>
        <Fact label={t('subscriptions.nextBilling')}>{formatEconomyDate(subscription.nextBillingDate)}</Fact>
        <Fact label={t('subscriptions.autoRenews')}>{subscription.autoRenew ? t('common.yes') : t('common.no')}</Fact>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>{t('subscriptions.invoices')}</CardTitle>
        </CardHeader>
        <CardContent>
          {data.invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('subscriptions.noInvoices')}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('subscriptions.invoiceNumber')}</TableHead>
                  <TableHead>{t('subscriptions.issued')}</TableHead>
                  <TableHead>{t('subscriptions.due')}</TableHead>
                  <TableHead>{t('subscriptions.paid')}</TableHead>
                  <TableHead>{t('subscriptions.amount')}</TableHead>
                  <TableHead>{t('subscriptions.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.invoices.map((invoice) => (
                  <TableRow key={invoice.id ?? invoice.invoiceNumber}>
                    <TableCell className="font-medium">{invoice.invoiceNumber || invoice.id}</TableCell>
                    <TableCell>{formatEconomyDate(invoice.invoiceDate)}</TableCell>
                    <TableCell>{invoice.dueDate ? formatEconomyDate(invoice.dueDate) : '—'}</TableCell>
                    <TableCell>{invoice.paidDate ? formatEconomyDate(invoice.paidDate) : '—'}</TableCell>
                    <TableCell>{formatEconomyMoney(invoice.amount, invoice.currency)}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(invoice.status ?? '')}>{invoice.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('subscriptions.history')}</CardTitle>
        </CardHeader>
        <CardContent>
          {data.history.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('subscriptions.noHistory')}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('subscriptions.issued')}</TableHead>
                  <TableHead>{t('subscriptions.entry')}</TableHead>
                  <TableHead>{t('subscriptions.amount')}</TableHead>
                  <TableHead>{t('subscriptions.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.history.map((entry) => (
                  <TableRow key={entry.id ?? `${entry.billingDate}-${entry.description}`}>
                    <TableCell>{formatEconomyDate(entry.billingDate)}</TableCell>
                    <TableCell>{entry.description}</TableCell>
                    <TableCell>{formatEconomyMoney(entry.amount, entry.currency)}</TableCell>
                    <TableCell>{entry.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {data.usage ? (
        <Card>
          <CardHeader>
            <CardTitle>{t('subscriptions.usage')}</CardTitle>
            {data.usage.isOverLimit ? <CardDescription>{t('subscriptions.overLimit')}</CardDescription> : null}
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <Fact label={t('subscriptions.users')}>
              {formatEconomyUnits(data.usage.usersCount)}
              {limit(data.usage.maxUsers)}
            </Fact>
            <Fact label={t('subscriptions.apiCalls')}>
              {formatEconomyUnits(data.usage.apiCallsThisMonth)}
              {limit(data.usage.maxApiCallsPerMonth)}
            </Fact>
            <Fact label={t('subscriptions.storageMb')}>
              {formatEconomyUnits(data.usage.storageUsedMb)}
              {limit(data.usage.maxStorageMb)}
            </Fact>
          </CardContent>
        </Card>
      ) : null}
    </EconomyWorkspace>
  );
}

function limit(maximum?: number | null) {
  return maximum == null ? '' : ` / ${formatEconomyUnits(maximum)}`;
}

function Fact({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{children}</p>
    </div>
  );
}

// The overdue and suspended states are where a buyer needs telling what to do; the
// words differ by how the subscription got there.
function DunningNotice({ reason, status, t }: { reason: string | null; status: string; t: Translate }) {
  if (status !== 'PastDue' && status !== 'Suspended') return null;
  const body =
    status === 'PastDue'
      ? t('subscriptions.dunning.pastDue')
      : reason === RETRIES_EXHAUSTED
        ? t('subscriptions.dunning.retryExhausted')
        : reason === REFUND_ISSUED
          ? t('subscriptions.dunning.refundIssued')
          : t('subscriptions.dunning.suspended');
  return (
    <Alert variant="destructive">
      <AlertTriangle className="size-4" aria-hidden="true" />
      <AlertTitle>{t('subscriptions.dunning.title')}</AlertTitle>
      <AlertDescription>{body}</AlertDescription>
    </Alert>
  );
}
