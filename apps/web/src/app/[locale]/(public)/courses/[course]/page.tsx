import { Loader2 } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { courseFallback, courseImage } from '@/components/courses/course/course-image';
import { CoursePreview } from '@/components/courses/course/course-preview';
import { isPreviewSlug } from '@/components/courses/course-picks';
import { CourseLandingPage } from '@/components/courses/course/course-landing-page';
import { Link } from '@/i18n/navigation';
import { getProductsContainingCourse } from '@/lib/courses/actions/enrollment.actions';
import { getCachedPublicCourseBySlug } from '@/lib/courses/cached-public-course';
import { getPublicCourseCatalog } from '@/lib/courses/services/course.service';
import { getCourseViewerAccess } from '@/lib/courses/services/course-viewer-access';
import { buildPageMetadata, SITE_BASE_URL } from '@/lib/seo';
import { buildCourseJsonLd, JsonLd } from '@/lib/seo/jsonld';

type CourseDetailPageProps = Pick<PageProps<'/[locale]/courses/[course]'>, 'params'>;

async function loadCourse({ locale, course: slug }: { locale: string; course: string }) {
  const [result, t, catalog] = await Promise.all([
    getCachedPublicCourseBySlug(slug),
    getTranslations({ locale, namespace: 'courseDetails' }),
    getTranslations({ locale, namespace: 'courseCatalog' }),
  ]);
  const course = result.data;
  const description = slug === 'intro2gpro' || slug === 'ai4games' ? t(`${slug}.summary`) : course?.description || catalog('metaDescription');
  const image = new URL(courseImage(course?.thumbnail) ?? courseFallback(slug), SITE_BASE_URL).href;
  return { result, t, catalog, description, image };
}

export async function generateMetadata({ params }: CourseDetailPageProps) {
  const route = await params;
  const { result, t, catalog, description, image } = await loadCourse(route);
  if (!result.success || !result.data) {
    if (result.reason === 'unavailable' && isPreviewSlug(route.course)) {
      const key = 'previews.' + route.course;
      return buildPageMetadata({
        path: '/courses/' + route.course,
        locale: route.locale,
        title: catalog(key + '.title') + ' — ' + catalog('preview') + ' — GameGuild',
        description: catalog(key + '.summary'),
      });
    }
    return result.reason === 'unavailable'
      ? { title: t('unavailable'), description: t('retryHint') }
      : { title: t('notFound'), description: t('notFoundHint') };
  }
  return buildPageMetadata({
    path: `/courses/${encodeURIComponent(route.course)}`,
    locale: route.locale,
    title: `${result.data.title || catalog('untitled')} — GameGuild`,
    description,
    ogImage: image,
    twitterLargeCard: true,
  });
}

async function CourseContent({ route }: { route: Awaited<CourseDetailPageProps['params']> }) {
  const { course: slug, locale } = route;
  const { result, t, catalog, description, image } = await loadCourse(route);
  const path = `${locale === 'pt-BR' ? '/pt-BR' : ''}/courses/${encodeURIComponent(slug)}`;
  if (!result.success || !result.data) {
    if (result.reason === 'not-found' || result.success) notFound();
    if (result.reason === 'unavailable' && isPreviewSlug(slug)) return <CoursePreview slug={slug} retryHref={path} />;
    return (
      <div className="mx-auto max-w-guild px-5 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{t('unavailable')}</h1>
        <p className="mt-4 text-zinc-300">{t('retryHint')}</p>
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <a href={path} className="inline-flex min-h-12 items-center rounded-xl bg-guild-accent px-5 font-semibold text-zinc-950 hover:bg-guild-hover">
            {catalog('retry')}
          </a>
          <Link href="/courses" className="inline-flex min-h-11 items-center font-semibold text-guild-accent hover:underline">
            {t('all')}
          </Link>
        </div>
      </div>
    );
  }

  const course = result.data;
  const [viewerAccess, products, related] = await Promise.all([
    course.id ? getCourseViewerAccess(String(course.id)) : Promise.resolve({ state: 'signed-out' as const }),
    getProductsContainingCourse(slug),
    getPublicCourseCatalog().catch(() => null),
  ]);
  const pricedProduct = products.find((product) => typeof product.price === 'number' && product.price >= 0);
  return (
    <>
      <JsonLd
        data={buildCourseJsonLd({
          name: course.title ?? catalog('untitled'),
          description,
          url: path,
          imageUrl: image,
          estimatedHours: course.estimatedHours ?? null,
          offer: pricedProduct ? { price: pricedProduct.price, priceCurrency: pricedProduct.currency ?? 'USD' } : null,
        })}
      />
      <CourseLandingPage course={course} viewerAccess={viewerAccess} products={products} relatedCourses={related?.success ? related.data : []} />
    </>
  );
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const route = await params;
  const t = await getTranslations({ locale: route.locale, namespace: 'courseDetails' });
  return (
    <main className="dark min-h-[60svh] bg-guild-canvas text-white [color-scheme:dark]">
      <Suspense
        fallback={
          <div role="status" className="flex min-h-[60svh] items-center justify-center gap-3">
            <Loader2 className="size-6 text-guild-accent motion-safe:animate-spin" aria-hidden="true" />
            {t('loading')}
          </div>
        }
      >
        <CourseContent route={route} />
      </Suspense>
    </main>
  );
}
