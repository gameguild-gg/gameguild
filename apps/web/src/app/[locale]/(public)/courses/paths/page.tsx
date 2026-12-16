import { getTranslations } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { buildPageMetadata } from '@/lib/seo';
import { LearningPaths, frame, textLink } from '../discovery';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'courseCatalog' });
  return buildPageMetadata({ path: '/courses/paths', locale, title: t('paths') + ' — GameGuild', description: t('pathsIntro') });
}
export default async function PathsPage() {
  const t = await getTranslations('courseCatalog');
  return (
    <main className="dark bg-guild-canvas text-white [color-scheme:dark]">
      <div className={`${frame} py-6 sm:py-12`}>
        <Link href="/courses" className={textLink}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('title')}
        </Link>
        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl" id="paths-title">
          {t('paths')}
        </h1>
        <p className="mt-3 mb-8 text-base text-zinc-300 sm:text-lg">{t('pathsIntro')}</p>
        <LearningPaths directory />
      </div>
    </main>
  );
}
