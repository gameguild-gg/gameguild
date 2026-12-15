import { CourseLoading } from '@/components/courses/course/course-loading-view';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { cache, Suspense } from 'react';
import { courseFallback, courseImage } from '@/components/courses/course/course-image';
import { CoursePreview } from '@/components/courses/course/course-preview';
import { isPreviewSlug } from '@/components/courses/course-picks';
import { CourseLandingPage } from '@/components/courses/course/course-landing-page';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/lib/courses/actions/enrollment.actions';
import { getPublicCourseProducts } from '@/lib/courses/services/course-products';
import { getCachedPublicCourseBySlug } from '@/lib/courses/cached-public-course';
import { getPublicCourseCatalog } from '@/lib/courses/services/course.service';
import { getCourseViewerAccess } from '@/lib/courses/services/course-viewer-access';
import { buildPageMetadata, SITE_BASE_URL } from '@/lib/seo';
import { buildCourseJsonLd, JsonLd } from '@/lib/seo/jsonld';

type CourseDetailPageProps = Pick<PageProps<'/[locale]/courses/[course]'>, 'params'>;

// The page and its metadata share one lookup, even on a cold cache or an API failure.
const lookup = cache(getCachedPublicCourseBySlug);

async function loadCourse({ locale, course: slug }: { locale: string; course: string }) {
  const [result, t, catalog] = await Promise.all([
    lookup(slug),
    getTranslations({ locale, namespace: 'courseDetails' }),
    getTranslations({ locale, namespace: 'courseCatalog' }),
  ]);
  const course = result.data;
  const description = slug === 'intro2gpro' || slug === 'ai4games' ? t(`${slug}.meta`) : course?.description || catalog('metaDescription');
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
    title:
      route.course === 'ai4games' || route.course === 'intro2gpro' ? t(route.course + '.metaTitle') : `${result.data.title || catalog('untitled')} — GameGuild`,
    description,
    ogImage: image,
    twitterLargeCard: true,
  });
}

async function CourseContent({ route, selectedOffer }: { route: Awaited<CourseDetailPageProps['params']>; selectedOffer?: string }) {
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
  // Keep the public outline independent of personalized access, pricing and the directory.
  const viewerAccess = course.id ? getCourseViewerAccess(String(course.id)) : { state: 'signed-out' as const };
  const products = course.id ? getPublicCourseProducts(String(course.id)) : Promise.resolve(null);
  const related = getPublicCourseCatalog({ timeoutMs: 3000 })
    .then((result) => (result.success ? result.data : []))
    .catch(() => []);
  return (
    <>
      <CourseLandingPage selectedOffer={selectedOffer} course={course} viewerAccess={viewerAccess} products={products} relatedCourses={related} />
      <Suspense fallback={null}>
        <CourseSchema
          products={products}
          details={{
            name: course.title ?? catalog('untitled'),
            description,
            url: path,
            imageUrl: image,
            estimatedHours: course.estimatedHours ?? null,
          }}
        />
      </Suspense>
    </>
  );
}

async function CourseSchema({ products, details }: { products: Promise<Product[] | null>; details: Parameters<typeof buildCourseJsonLd>[0] }) {
  const price = (await products)?.find((product) => typeof product.price === 'number' && product.price >= 0);
  return <JsonLd data={buildCourseJsonLd({ ...details, offer: price ? { price: price.price, priceCurrency: price.currency ?? 'USD' } : null })} />;
}

export default async function CourseDetailPage({ params, searchParams }: PageProps<'/[locale]/courses/[course]'>) {
  const [route, { offer }] = await Promise.all([params, searchParams]);
  return (
    <main className="dark min-h-[60svh] bg-guild-canvas text-white [color-scheme:dark]">
      <Suspense fallback={<CourseLoading slug={route.course} />}>
        <CourseContent route={route} selectedOffer={typeof offer === 'string' ? offer : undefined} />
      </Suspense>
    </main>
  );
}
