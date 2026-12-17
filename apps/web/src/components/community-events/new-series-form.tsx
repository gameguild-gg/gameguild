'use client';

import { useMemo, useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@game-guild/ui/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@game-guild/ui/components/card';
import { Input } from '@game-guild/ui/components/input';
import { Label } from '@game-guild/ui/components/label';
import { NativeSelect, NativeSelectOption } from '@game-guild/ui/components/native-select';
import { Textarea } from '@game-guild/ui/components/textarea';
import { createCommunityEventSeries } from '@/lib/community-events/actions';
import { WEEKDAY_NAMES } from '@/lib/community-events/schedule';
import { COMMUNITY_EVENTS_PATH } from '@/lib/community-events/types';
import { browserTimeZone, supportedTimeZones } from '@/lib/date-time-zone';
import { Plus } from 'lucide-react';
import { resolveCommunityEventsError } from './error-text';

interface NewSeriesFormProps {
  defaultOpen?: boolean;
}

function defaultStartDate(): string {
  const tomorrow = new Date(Date.now() + 86_400_000);
  return tomorrow.toISOString().slice(0, 10);
}

export function NewSeriesForm({ defaultOpen = false }: NewSeriesFormProps) {
  const t = useTranslations('communityEvents');
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [weekday, setWeekday] = useState<string>('Friday');
  const [firstDate, setFirstDate] = useState<string>(defaultStartDate);
  const [localTime, setLocalTime] = useState('19:00');
  const [timeZoneId, setTimeZoneId] = useState<string>(() => browserTimeZone('UTC'));
  const [durationMinutes, setDurationMinutes] = useState('60');
  const timeZones = useMemo(() => supportedTimeZones(), []);

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {t('newSeries.openButton')}
      </Button>
    );
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedDuration = Number.parseInt(durationMinutes, 10);
    startTransition(async () => {
      const result = await createCommunityEventSeries({
        title,
        description,
        weekday,
        firstDate,
        localTime,
        timeZoneId,
        durationMinutes: Number.isFinite(parsedDuration) ? parsedDuration : undefined,
      });
      if (!result.success) {
        toast.error(resolveCommunityEventsError(result.error, t));
        return;
      }
      toast.success(t('newSeries.createdToast'));
      setTitle('');
      setDescription('');
      setOpen(false);
      if (result.data.id) {
        router.push(`${COMMUNITY_EVENTS_PATH}?series=${encodeURIComponent(result.data.id)}`);
      }
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>{t('newSeries.title')}</CardTitle>
        <CardDescription>{t('newSeries.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="new-series-title">{t('newSeries.titleLabel')}</Label>
            <Input
              id="new-series-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t('newSeries.titlePlaceholder')}
              maxLength={160}
              required
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="new-series-description">{t('newSeries.descriptionLabel')}</Label>
            <Textarea
              id="new-series-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={t('newSeries.descriptionPlaceholder')}
              rows={2}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-series-weekday">{t('newSeries.weekdayLabel')}</Label>
            <NativeSelect
              id="new-series-weekday"
              className="w-full"
              value={weekday}
              onChange={(event) => setWeekday(event.target.value)}
            >
              {WEEKDAY_NAMES.map((day) => (
                <NativeSelectOption key={day} value={day}>
                  {t(`weekdays.${day}`)}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-series-time">{t('newSeries.localTimeLabel')}</Label>
            <Input
              id="new-series-time"
              type="time"
              value={localTime}
              onChange={(event) => setLocalTime(event.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-series-first-date">{t('newSeries.firstDateLabel')}</Label>
            <Input
              id="new-series-first-date"
              type="date"
              value={firstDate}
              onChange={(event) => setFirstDate(event.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-series-duration">{t('newSeries.durationLabel')}</Label>
            <Input
              id="new-series-duration"
              type="number"
              min={15}
              max={480}
              value={durationMinutes}
              onChange={(event) => setDurationMinutes(event.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="new-series-timezone">{t('newSeries.timeZoneLabel')}</Label>
            <NativeSelect
              id="new-series-timezone"
              className="w-full"
              value={timeZoneId}
              onChange={(event) => setTimeZoneId(event.target.value)}
            >
              {timeZones.map((zone) => (
                <NativeSelectOption key={zone} value={zone}>
                  {zone}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <Button type="submit" disabled={isPending}>
              {t('newSeries.createButton')}
            </Button>
            {!defaultOpen && (
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                {t('newSeries.cancelButton')}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
