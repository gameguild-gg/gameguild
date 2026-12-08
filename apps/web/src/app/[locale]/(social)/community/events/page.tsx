import { auth } from '@/auth';
import { ChoiceCastCard } from '@/components/community-events/choice-cast-card';
import { NewSeriesForm } from '@/components/community-events/new-series-form';
import { SeriesControls } from '@/components/community-events/series-controls';
import { SeriesWeeksList } from '@/components/community-events/series-weeks-list';
import { Link } from '@/i18n/navigation';
import { isTenantAdministrator } from '@/lib/community-events/mappers';
import {
  getCommunityEventCast,
  listCommunityEventSeries,
  listCommunityEventWeeks,
} from '@/lib/community-events/queries';
import {
  COMMUNITY_EVENTS_PATH,
  type CommunityEventSeries,
  type CommunityEventSeriesStatus,
} from '@/lib/community-events/types';
import { buildPageMetadata } from '@/lib/seo';
import { Badge } from '@game-guild/ui/components/badge';
import { buttonVariants } from '@game-guild/ui/components/button-variants';
import { CalendarDays } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import React from 'react';

export const metadata = buildPageMetadata({
  path: COMMUNITY_EVENTS_PATH,
  title: 'Community Events — GameGuild',
  description:
    'Weekly community events whose content is proposed and chosen by member vote through Choice Cast.',
  twitterLargeCard: true,
});

interface CommunityEventsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ series?: string | string[] }>;
}

function seriesBadgeVariant(
  status: CommunityEventSeriesStatus,
): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'Published':
      return 'default';
    case 'Paused':
      return 'secondary';
    case 'Concluded':
      return 'destructive';
    default:
      return 'outline';
  }
}

function selectSeries(
  seriesList: CommunityEventSeries[],
  requestedId: string | undefined,
): CommunityEventSeries | null {
  if (seriesList.length === 0) return null;
  if (requestedId) {
    const exact = seriesList.find((item) => item.id === requestedId);
    if (exact) return exact;
  }
  return seriesList.find((item) => item.status === 'Published') ?? seriesList[0] ?? null;
}

export default async function CommunityEventsPage({
  params,
  searchParams,
}: CommunityEventsPageProps): Promise<React.JSX.Element> {
  const [{ locale }, resolvedSearch, session, seriesList] = await Promise.all([
    params,
    searchParams,
    auth(),
    listCommunityEventSeries(),
  ]);
  const t = await getTranslations({ locale, namespace: 'communityEvents' });

  const requestedId =
    typeof resolvedSearch.series === 'string'
      ? resolvedSearch.series
      : Array.isArray(resolvedSearch.series)
        ? resolvedSearch.series[0]
        : undefined;
  const activeSeries = selectSeries(seriesList, requestedId);

  const [cast, weeks] = activeSeries
    ? await Promise.all([
        getCommunityEventCast(activeSeries.id),
        listCommunityEventWeeks(activeSeries.id),
      ])
    : [null, []];

  const viewerId = session?.user?.id ?? null;
  const isTenantAdmin = isTenantAdministrator(session?.user?.roles);
  const canManage = Boolean(
    activeSeries && (isTenantAdmin || (viewerId && activeSeries.hostUserId === viewerId)),
  );

  return (
    <main className="px-4 py-12">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
              <CalendarDays className="size-6" />
              {t('page.title')}
            </h1>
            <p className="mt-1 text-muted-foreground">{t('page.subtitle')}</p>
          </div>
          {isTenantAdmin && seriesList.length > 0 && <NewSeriesForm />}
        </header>

        {seriesList.length === 0 ? (
          <div className="space-y-6">
            <div className="rounded-xl border p-8 text-center">
              <p className="text-base font-medium">{t('empty.title')}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t('empty.description')}</p>
            </div>
            {isTenantAdmin && <NewSeriesForm defaultOpen />}
          </div>
        ) : (
          activeSeries && (
            <div className="space-y-6">
              {seriesList.length > 1 && (
                <nav aria-label={t('series.switcherLabel')} className="flex flex-wrap gap-2">
                  {seriesList.map((item) => {
                    const isActive = item.id === activeSeries.id;
                    return (
                      <Link
                        key={item.id}
                        href={`${COMMUNITY_EVENTS_PATH}?series=${encodeURIComponent(item.id)}`}
                        className={buttonVariants({
                          size: 'sm',
                          variant: isActive ? 'default' : 'outline',
                        })}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {item.title}
                      </Link>
                    );
                  })}
                </nav>
              )}

              <section className="flex flex-wrap items-start justify-between gap-4 rounded-xl border bg-card p-6">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold">{activeSeries.title}</h2>
                    <Badge variant={seriesBadgeVariant(activeSeries.status)}>
                      {t(`seriesStatus.${activeSeries.status}`)}
                    </Badge>
                  </div>
                  {activeSeries.description && (
                    <p className="text-sm text-muted-foreground">{activeSeries.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {t('series.scheduleSummary', {
                      days: activeSeries.daysOfWeek
                        .map((day) => t(`weekdays.${day}`))
                        .join(', '),
                      duration: activeSeries.durationMinutes,
                      zone: activeSeries.timeZoneId,
                    })}
                  </p>
                </div>

                {canManage && (
                  <SeriesControls seriesId={activeSeries.id} status={activeSeries.status} />
                )}
              </section>

              {cast ? (
                <ChoiceCastCard series={activeSeries} cast={cast} canManage={canManage} />
              ) : (
                <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                  {activeSeries.status === 'Draft' ? t('cast.draftNotice') : t('cast.noneActive')}
                </div>
              )}

              <SeriesWeeksList
                weeks={weeks}
                seriesTitle={activeSeries.title}
                canManage={canManage}
              />
            </div>
          )
        )}
      </div>
    </main>
  );
}
