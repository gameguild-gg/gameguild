'use client';

import type { EconomySubscriptionsData, EconomySubscriptionRow } from '@/lib/economy/subscriptions';
import { Link } from '@/i18n/navigation';
import { Badge } from '@game-guild/ui/components/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@game-guild/ui/components/card';
import { Checkbox } from '@game-guild/ui/components/checkbox';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { EconomyIssue, EconomyPageHeader, EconomyWorkspace, formatEconomyDate, formatEconomyMoney, statusVariant } from './economy-ui';

/**
 * The buyer's subscriptions (#1298 J3): what each one costs, when it bills again and
 * whether it is in trouble. The actions live on each subscription's own page.
 */
export function EconomySubscriptionsWorkspace({ data }: { data: EconomySubscriptionsData }) {
  const t = useTranslations('economy');
  const filterId = useId();
  const [expiringOnly, setExpiringOnly] = useState(false);
  const rows = expiringOnly ? data.subscriptions.filter((row) => row.isExpiring) : data.subscriptions;

  return (
    <EconomyWorkspace>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <EconomyPageHeader title={t('subscriptions.title')} description={t('subscriptions.description')} />
        <Link className="text-sm underline" href="/workspace/economy/subscriptions/plans">
          {t('subscriptions.checkout.browsePlans')}
        </Link>
      </div>
      <EconomyIssue issue={data.issue} />
      {data.subscriptions.length > 0 ? (
        <label className="flex items-center gap-2 text-sm" htmlFor={filterId}>
          <Checkbox
            checked={expiringOnly}
            id={filterId}
            onCheckedChange={(checked) => setExpiringOnly(checked)}
          />
          {t('subscriptions.expiringOnly')}
        </label>
      ) : null}
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('subscriptions.empty')}</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((row) => (
            <li key={row.id}>
              <Link className="block" href={`/workspace/economy/subscriptions/${row.id}`}>
                <Card>
                  <CardHeader className="flex-row items-center justify-between">
                    <CardTitle className="text-base">{row.planName || t('subscriptions.unnamedPlan')}</CardTitle>
                    <Badge variant={statusVariant(row.status)}>{t(`subscriptions.statuses.${row.status}`)}</Badge>
                  </CardHeader>
                  <CardContent className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">
                    <span>{billingLabel(row)}</span>
                    <span>{scheduleLabel(t, row)}</span>
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </EconomyWorkspace>
  );
}

function billingLabel(row: EconomySubscriptionRow) {
  const price = formatEconomyMoney(row.amount, row.currency);
  return row.billingCycle ? `${price} · ${row.billingCycle}` : price;
}

type Translate = (key: string, values?: Record<string, string>) => string;

// What happens next: the next charge while it renews, otherwise when it ends.
function scheduleLabel(t: Translate, row: EconomySubscriptionRow) {
  if (row.nextBillingDate) return `${t('subscriptions.nextBilling')}: ${formatEconomyDate(row.nextBillingDate)}`;
  if (row.endDate) return t('subscriptions.endsOn', { date: formatEconomyDate(row.endDate) });
  return row.autoRenew ? t('subscriptions.autoRenews') : '';
}
