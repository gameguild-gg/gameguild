import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo';
import { CoursePreview } from '@/components/courses/course/course-preview';
import { isPreviewSlug } from '@/components/courses/course-picks';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  if (!isPreviewSlug(slug)) notFound();
  const t = await getTranslations({ locale, namespace: 'courseCatalog' });
  const key = 'previews.' + slug;
  return buildPageMetadata({
    path: '/courses/preview/' + slug,
    locale,
    title: t(key + '.title') + ' — ' + t('preview') + ' — GameGuild',
    description: t(key + '.summary'),
  });
}

export default async function PreviewPage({ params }: Props) {
  const { slug } = await params;
  if (!isPreviewSlug(slug)) notFound();
  return (
    <main className="dark bg-guild-canvas text-white [color-scheme:dark]">
      <CoursePreview slug={slug} />
    </main>
  );
}
