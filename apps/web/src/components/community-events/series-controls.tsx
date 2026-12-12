'use client';

import { useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Button } from '@game-guild/ui/components/button';
import { setCommunityEventSeriesStatus } from '@/lib/community-events/actions';
import type { CommunityEventSeriesStatus } from '@/lib/community-events/types';
import { resolveCommunityEventsError } from './error-text';

interface SeriesControlsProps {
  seriesId: string;
  status: CommunityEventSeriesStatus;
}

export function SeriesControls({ seriesId, status }: SeriesControlsProps) {
  const t = useTranslations('communityEvents');
  const [isPending, startTransition] = useTransition();

  if (status === 'Concluded') return null;

  const updateStatus = (nextStatus: CommunityEventSeriesStatus, messageKey: string) => {
    startTransition(async () => {
      const result = await setCommunityEventSeriesStatus({ seriesId, status: nextStatus });
      if (!result.success) {
        toast.error(resolveCommunityEventsError(result.error, t));
        return;
      }
      toast.success(t(messageKey));
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === 'Draft' && (
        <Button
          size="sm"
          disabled={isPending}
          onClick={() => updateStatus('Published', 'series.toastPublished')}
        >
          {t('series.publish')}
        </Button>
      )}
      {status === 'Published' && (
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => updateStatus('Paused', 'series.toastPaused')}
        >
          {t('series.pause')}
        </Button>
      )}
      {status === 'Paused' && (
        <Button
          size="sm"
          disabled={isPending}
          onClick={() => updateStatus('Published', 'series.toastResumed')}
        >
          {t('series.resume')}
        </Button>
      )}
      <Button
        size="sm"
        variant="destructive"
        disabled={isPending}
        onClick={() => updateStatus('Concluded', 'series.toastConcluded')}
      >
        {t('series.conclude')}
      </Button>
    </div>
  );
}
