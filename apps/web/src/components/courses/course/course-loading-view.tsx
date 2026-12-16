import { useTranslations } from 'next-intl';
import { isPreviewSlug, previewCovers } from '../course-picks';
import { CourseFeature } from './course-feature';
import { CourseArtwork } from './course-artwork';

const frame = 'mx-auto w-full max-w-guild px-5 sm:px-6 lg:px-8';
const shell = 'dark min-h-svh bg-guild-canvas text-white [color-scheme:dark]';
const placeholder = 'rounded-md bg-white/10 motion-safe:animate-pulse';

// Keep the same crop, title scale and text measure as the finished course.
// Only locally known syllabi can supply an identity before the API responds.
export function CourseLoading({ slug, discovery = false }: { slug?: string; discovery?: boolean }) {
  const t = useTranslations('courseCatalog');
  const detail = useTranslations('courseDetails');
  const known = isPreviewSlug(slug);
  const label = discovery ? t('loading') : detail('loading');
  return (
    <div data-course-loading className="min-h-svh">
      <span role="status" className="sr-only">
        {label}
      </span>
      <div className={discovery ? 'bg-guild-footer' : 'bg-guild-canvas'}>
        <CourseFeature
          detail={!discovery}
          course={{ slug, thumbnail: known ? previewCovers[slug] : undefined }}
          title={known ? t('previews.' + slug + '.title') : t('title')}
          summary={known ? t('previews.' + slug + '.summary') : undefined}
          discipline={label}
        >
          <span aria-hidden="true" className="flex min-h-12 w-full max-w-xs items-center gap-5">
            <span className="h-11 w-2/5 rounded-xl bg-guild-accent/25 motion-safe:animate-pulse" />
            <span className={placeholder + ' h-3 w-1/3'} />
          </span>
        </CourseFeature>
      </div>
      <div aria-hidden="true" className="border-y border-white/10 bg-guild-panel">
        {discovery ? (
          <div className={frame + ' grid grid-cols-2 gap-4 py-5 sm:grid-cols-4 lg:gap-6'}>
            {Object.entries(previewCovers)
              .slice(1)
              .map(([id, cover]) => (
                <div key={id}>
                  <div className="relative aspect-[2.3] overflow-hidden rounded-lg sm:aspect-[1.75] md:aspect-[2.1] xl:aspect-[2.5]">
                    <CourseArtwork slug={id} thumbnail={cover} wide />
                  </div>
                  <div className={placeholder + ' mt-3 h-3 w-2/3'} />
                </div>
              ))}
          </div>
        ) : (
          <div className={frame + ' flex min-h-12 items-center gap-5 sm:min-h-14 sm:gap-9'}>
            {[1, 2, 3, 4].map((id) => (
              <span key={id} className={placeholder + ' h-3 w-16'} />
            ))}
          </div>
        )}
      </div>
      <div aria-hidden="true" className={frame + ' space-y-5 py-10 sm:py-14 lg:py-20'}>
        <div className={placeholder + ' h-8 w-3/5 max-w-sm'} />
        <div className={placeholder + ' h-4 w-full max-w-lg'} />
        <div className={placeholder + ' h-4 w-4/5 max-w-md'} />
      </div>
    </div>
  );
}

export function CoursesLoadingPage() {
  return (
    <main className={shell}>
      <CourseLoading discovery slug="intro2gpro" />
    </main>
  );
}

export function DetailLoadingPage() {
  return (
    <main className={shell}>
      <CourseLoading />
    </main>
  );
}

export function DirectoryLoadingPage() {
  const t = useTranslations('courseCatalog');
  return (
    <main className={shell} data-course-loading>
      <div className={frame + ' py-6 sm:py-12'}>
        <p role="status" className="flex min-h-11 items-center text-sm font-semibold text-guild-accent">
          {t('loading')}
        </p>
        <h1 className="my-5 text-3xl font-bold tracking-tight sm:text-4xl">{t('browse')}</h1>
        <div aria-hidden="true" className="divide-y divide-white/10 border-y border-white/10">
          {[1, 2, 3, 4, 5].map((id) => (
            <div key={id} className="flex items-center gap-4 py-4 sm:gap-6 sm:py-6">
              <div className={placeholder + ' aspect-video w-20 sm:w-36 lg:w-40'} />
              <div className="flex-1 space-y-3">
                <div className={placeholder + ' h-3 w-20'} />
                <div className={placeholder + ' h-5 w-4/5 max-w-sm'} />
                <div className={placeholder + ' h-3 w-1/2 max-w-44'} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
