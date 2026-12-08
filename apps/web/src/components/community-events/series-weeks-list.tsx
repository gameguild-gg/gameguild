'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Badge } from '@game-guild/ui/components/badge';
import { Button } from '@game-guild/ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@game-guild/ui/components/card';
import { Input } from '@game-guild/ui/components/input';
import { Label } from '@game-guild/ui/components/label';
import { cancelCommunityEventWeek } from '@/lib/community-events/actions';
import type { CommunityEventWeek, CommunityEventWeekStatus } from '@/lib/community-events/types';
import { formatSocialDateTime } from '@/lib/feed/format';
import { resolveCommunityEventsError } from './error-text';

interface SeriesWeeksListProps {
  weeks: CommunityEventWeek[];
  seriesTitle: string;
  canManage: boolean;
}

function weekVariant(
  status: CommunityEventWeekStatus,
): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'Completed':
      return 'secondary';
    case 'Cancelled':
      return 'destructive';
    default:
      return 'outline';
  }
}

export function SeriesWeeksList({ weeks, seriesTitle, canManage }: SeriesWeeksListProps) {
  const t = useTranslations('communityEvents');
  const [isPending, startTransition] = useTransition();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const handleCancelSubmit = (event: React.FormEvent<HTMLFormElement>, occurrenceId: string) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await cancelCommunityEventWeek({ occurrenceId, reason });
      if (!result.success) {
        toast.error(resolveCommunityEventsError(result.error, t));
        return;
      }
      setCancellingId(null);
      setReason('');
      toast.success(t('weeks.cancelledToast'));
    });
  };

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>{t('weeks.heading')}</CardTitle>
      </CardHeader>
      <CardContent>
        {weeks.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">{t('weeks.empty')}</p>
        ) : (
          <ul className="divide-y">
            {weeks.map((week) => (
              <li key={week.id} className="space-y-3 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{week.title ?? seriesTitle}</span>
                      <Badge variant={weekVariant(week.status)}>
                        {t(`weekStatus.${week.status}`)}
                      </Badge>
                      {week.castStatus && (
                        <Badge variant="outline">{t(`castStatus.${week.castStatus}`)}</Badge>
                      )}
                      {week.dstAdjusted && (
                        <Badge variant="secondary">{t('weeks.dstAdjusted')}</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatSocialDateTime(week.startsAtUtc)}
                    </p>
                    {week.description && (
                      <p className="text-sm text-muted-foreground">{week.description}</p>
                    )}
                    {week.cancellationReason && (
                      <p className="text-xs text-destructive">
                        {t('weeks.cancelledReason', { reason: week.cancellationReason })}
                      </p>
                    )}
                  </div>

                  {canManage && week.status === 'Scheduled' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isPending}
                      onClick={() => {
                        setCancellingId((current) => (current === week.id ? null : week.id));
                        setReason('');
                      }}
                    >
                      {t('weeks.cancelAction')}
                    </Button>
                  )}
                </div>

                {cancellingId === week.id && (
                  <form
                    onSubmit={(event) => handleCancelSubmit(event, week.id)}
                    className="flex flex-wrap items-end gap-2 rounded-lg border bg-muted/30 p-3"
                  >
                    <div className="min-w-60 flex-1 space-y-1">
                      <Label htmlFor={`cancel-reason-${week.id}`}>{t('weeks.cancelReasonLabel')}</Label>
                      <Input
                        id={`cancel-reason-${week.id}`}
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder={t('weeks.cancelReasonPlaceholder')}
                        required
                      />
                    </div>
                    <Button type="submit" size="sm" variant="destructive" disabled={isPending}>
                      {t('weeks.confirmCancel')}
                    </Button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
