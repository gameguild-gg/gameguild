import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { buildPageMetadata } from '@/lib/seo';
import { CourseFeature } from '@/components/courses/course/course-feature';
import { frame, primary } from '../../discovery';
import { previewCovers, type PreviewSlug } from '@/components/courses/course-picks';

type Props = { params: Promise<{ locale: string; slug: string }> };

async function preview(params: Props['params']) {
  const { locale, slug } = await params;
  if (!Object.hasOwn(previewCovers, slug)) notFound();
  const t = await getTranslations({ locale, namespace: 'courseCatalog' });
  const key = 'previews.' + slug;
  return { locale, slug, t, title: t(key + '.title'), summary: t(key + '.summary'), key, thumbnail: previewCovers[slug as PreviewSlug] };
}
export async function generateMetadata({ params }: Props) {
  const { locale, slug, title, t, summary } = await preview(params);
  return buildPageMetadata({ path: '/courses/preview/' + slug, locale, title: title + ' — ' + t('preview') + ' — GameGuild', description: summary });
}

export default async function PreviewPage({ params }: Props) {
  const { slug, t, title, summary, thumbnail, key } = await preview(params);
  const details = await getTranslations('courseDetails');
  return (
    <main className="dark bg-guild-canvas text-white [color-scheme:dark]">
      <CourseFeature course={{ slug, thumbnail }} title={title} discipline={t('preview')} summary={summary} detail>
        <Link href="/courses/all" className={primary}>
          {t('browse')} <ArrowRight aria-hidden="true" className="size-5" />
        </Link>
      </CourseFeature>
      <div className={`${frame} grid gap-9 py-10 md:grid-cols-2 md:gap-16 md:py-16`}>
        <section>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{details('curriculum')}</h2>
          <ol className="mt-4 divide-y divide-white/10">
            {[0, 1, 2].map((index) => (
              <li key={index} className="flex gap-5 py-4 text-base sm:text-lg">
                <span className="font-bold text-guild-accent">0{index + 1}</span>
                {t(key + '.topics.' + index)}
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('exercise')}</h2>
          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-pretty">{t(key + '.task')}</p>
          <p className="mt-6 text-sm text-zinc-400">{t('previewNotice')}</p>
        </section>
      </div>
    </main>
  );
}
