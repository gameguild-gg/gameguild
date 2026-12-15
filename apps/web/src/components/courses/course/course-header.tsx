import { Suspense, use, type ReactNode } from 'react';
import Image from 'next/image';
import { detailAnchor } from './course-practice';
import { courseFrame } from './course-sections';
import { isPreviewSlug } from '../course-picks';
import { ArrowDown, ArrowRight, Play, Monitor, Languages, UserRoundCheck, Tag, GraduationCap, type LucideIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Program } from '@/lib/api/generated';
import type { Product } from '@/lib/courses/actions/enrollment.actions';
import { getProgramForCourse } from '@/lib/courses/public-programs';
import type { CourseViewerAccess } from '@/lib/courses/services/course-viewer-access';
import { getCourseLevelConfig } from '@/lib/courses/services/course.service';
import { getLearnerCourseContentHref } from '@/lib/learner/paths';
import { GuestEnrollment } from './guest-enrollment';
import { hasOfferChoices, isBundle, priceLabel } from './course-offers';
import { CourseFeature } from './course-feature';
import { CourseCheckoutButton } from './course-checkout-button';
import { CourseSelfEnrollButton } from './course-self-enroll-button';

interface CourseHeaderProps {
  course: Program;
  viewerAccess: CourseViewerAccess | Promise<CourseViewerAccess>;
  products: Product[] | Promise<Product[] | null>;
  lessonCount: number;
  selectedOffer?: string;
}

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
const primary = `${focus} inline-flex h-auto min-h-12 max-w-full items-center justify-center gap-2 rounded-xl bg-guild-accent px-3 py-3 text-center text-sm leading-snug font-bold sm:px-5 sm:text-base whitespace-normal text-zinc-950 hover:bg-guild-hover active:bg-guild-pressed`;

type AccessProps = Omit<CourseHeaderProps, 'lessonCount'>;

export function CourseShortcut({ course, viewerAccess }: Pick<AccessProps, 'course' | 'viewerAccess'>) {
  const t = useTranslations('courseDetails');
  const { state } = 'state' in viewerAccess ? viewerAccess : use(viewerAccess);
  const slug = course.slug?.trim();
  const enrolled = state === 'has-access';
  if (!slug || state === 'unavailable' || (!enrolled && !course.isEnrollmentOpen)) return null;
  return (
    <a
      href="#enrollment"
      className={
        focus +
        ' inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-[5px] border-guild-footer bg-guild-accent px-6 py-3 text-center text-sm font-bold text-zinc-950 shadow-xl ring-1 ring-white/20 hover:bg-guild-hover sm:text-base [@media(max-height:420px)]:py-1'
      }
    >
      {t(enrolled ? 'resume' : 'enroll')} <ArrowDown aria-hidden="true" className="size-4 shrink-0" />
    </a>
  );
}

function AccessAction({ course, viewerAccess: access, products: pricing, besideOffers }: AccessProps & { besideOffers?: boolean }) {
  const t = useTranslations('courseDetails');
  const locale = useLocale();
  const slug = course.slug?.trim();
  const viewerAccess = 'state' in access ? access : use(access);
  if (viewerAccess.state === 'has-access' && slug) {
    return (
      <Link className={primary} href={getLearnerCourseContentHref(slug)}>
        {t('continue')} <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
      </Link>
    );
  }
  if (viewerAccess.state === 'signed-out') {
    if (course.isEnrollmentOpen && slug) {
      return <GuestEnrollment slug={slug} title={course.title?.trim() || slug} thumbnail={course.thumbnail} products={pricing} buttonClassName={primary} />;
    }
    const destination = (locale === 'pt-BR' ? '/pt-BR' : '') + '/courses/' + encodeURIComponent(slug ?? '');
    return (
      <Link className={primary} href={slug ? '/sign-in?redirectTo=' + encodeURIComponent(destination) : '/sign-in'}>
        {t('signInAccess')} <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
      </Link>
    );
  }
  if (viewerAccess.state === 'no-access' && course.isEnrollmentOpen && slug) {
    const products = Array.isArray(pricing) ? pricing : use(pricing);
    if (products === null) return <p className="text-zinc-200">{t('accessError')}</p>;
    if (besideOffers && hasOfferChoices(products)) return null;
    return products.length ? (
      <CourseCheckoutButton courseSlug={slug} products={products} buttonClassName={primary} />
    ) : (
      <CourseSelfEnrollButton courseSlug={slug} buttonClassName={primary} />
    );
  }
  return <p className="text-zinc-200">{viewerAccess.state === 'unavailable' ? t('accessError') : t('closed')}</p>;
}

const secondary = focus + ' inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-white hover:text-guild-accent sm:text-base';

function EnrollmentAction(props: AccessProps & { besideOffers?: boolean }) {
  const t = useTranslations('courseDetails');
  return (
    <Suspense
      fallback={
        <span role="status" className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-guild-accent">
          <span aria-hidden="true" className="size-2 rounded-full bg-current motion-safe:animate-pulse" />
          {t('checkingAccess')}
        </span>
      }
    >
      <AccessAction {...props} />
    </Suspense>
  );
}

function Fact({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="grid content-center gap-y-1 md:grid-cols-[auto_1fr] md:gap-x-3 md:gap-y-0 md:px-4 md:first:pl-0 md:last:pr-0 lg:px-8">
      <dt className="flex items-center gap-2 text-sm text-zinc-400 md:contents">
        <Icon aria-hidden="true" className="size-4 shrink-0 self-center text-guild-accent md:row-span-2 md:size-5 lg:size-6" />
        <span className="text-xs font-medium text-zinc-400 sm:text-sm">{label}</span>
      </dt>
      <dd className="text-base font-semibold tracking-tight lg:text-xl">{children}</dd>
    </div>
  );
}

function CoursePrice({ products }: Pick<AccessProps, 'products'>) {
  const locale = useLocale();
  const t = useTranslations('courseDetails');
  const enrollment = useTranslations('courseEnrollment');
  const offers = Array.isArray(products) ? products : use(products);
  if (!offers) return null;
  const single = offers.filter((p) => !isBundle(p));
  if (offers.length && !single.length) return null;
  const label = priceLabel(single.find((p) => p.price === 0) ?? single[0], locale, enrollment('free'));
  return (
    label && (
      <Fact icon={Tag} label={t('priceLabel')}>
        {label}
      </Fact>
    )
  );
}

export function CourseFacts({ course, products }: Pick<AccessProps, 'course' | 'products'>) {
  const t = useTranslations('courseDetails');
  return (
    <div className={courseFrame}>
      <dl className="grid grid-cols-2 gap-y-5 gap-x-3 border-b border-white/10 py-6 md:grid-cols-none md:auto-cols-fr md:grid-flow-col md:gap-x-0 md:divide-x md:divide-white/10 md:py-7">
        <Fact icon={Monitor} label={t('formatLabel')}>
          {t('online')}
        </Fact>
        <Fact icon={Languages} label={t('languageLabel')}>
          {t('inEnglish')}
        </Fact>
        <Fact icon={GraduationCap} label={t('providerLabel')}>
          <Link className={focus + ' hover:text-guild-accent'} href="/about">
            {t('provider')}
          </Link>
        </Fact>
        <Fact icon={UserRoundCheck} label={t('enrollmentLabel')}>
          {t(course.isEnrollmentOpen ? 'open' : 'unavailableEnrollment')}
        </Fact>
        <Suspense fallback={null}>
          <CoursePrice products={products} />
        </Suspense>
      </dl>
    </div>
  );
}

function OfferChoices(props: AccessProps) {
  const locale = useLocale();
  const t = useTranslations('courseDetails');
  const enrollment = useTranslations('courseEnrollment');
  const access = 'state' in props.viewerAccess ? props.viewerAccess : use(props.viewerAccess);
  if (!props.course.isEnrollmentOpen || access.state === 'has-access' || access.state === 'unavailable') return null;
  const products = Array.isArray(props.products) ? props.products : use(props.products);
  if (!products || !hasOfferChoices(products)) return null;
  return (
    <div role="group" aria-label={t('options')} className="mt-6 grid gap-4 md:grid-cols-2">
      {products.map((product) => {
        const bundle = isBundle(product);
        const selected = props.selectedOffer === product.id;
        return (
          <div
            key={product.id}
            data-selected={selected || undefined}
            className="flex flex-col items-start rounded-xl border border-white/15 bg-guild-canvas/95 p-5 sm:p-7 data-selected:border-guild-accent"
          >
            <p className="text-sm font-semibold text-guild-accent">
              {t(bundle ? 'bundle' : 'single')}
              {selected && ' · ' + t('review.selected')}
            </p>
            <h3 className="mt-2 text-xl font-bold">{product.name}</h3>
            {product.description && <p className="mt-2 max-w-prose text-zinc-300">{product.description}</p>}
            <p className="mt-auto pt-5 text-2xl font-bold">{priceLabel(product, locale, enrollment('free'))}</p>
            {access.state === 'no-access' && (
              <div className="mt-4">
                <EnrollmentAction {...props} products={[product]} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function CourseClosing({ lessonCount, ...props }: CourseHeaderProps) {
  const t = useTranslations('courseDetails');
  const slug = props.course.slug?.trim();
  const curated = slug === 'ai4games' || slug === 'intro2gpro';
  return (
    <section id="enrollment" tabIndex={-1} className={detailAnchor + ' ' + courseFrame + ' py-10 sm:py-14 lg:py-20'} aria-labelledby="enrollment-heading">
      <div className="relative isolate overflow-hidden rounded-2xl bg-guild-footer px-5 py-8 sm:p-10 lg:p-14 xl:p-16">
        <Image alt="" fill sizes="(min-width:1728px) 1660px, 100vw" className="-z-20 object-cover object-[65%_62%]" src="/assets/images/guild-campfire.webp" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/95 via-black/80 to-black/50 md:to-black/5" />
        <p className="mb-3 text-sm font-bold text-guild-accent">{props.course.title}</p>
        <h2 id="enrollment-heading" className="max-w-xl text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
          {curated && props.course.isEnrollmentOpen ? t(slug + '.invitation') : t('closing')}
        </h2>
        {curated && Boolean(props.course.isEnrollmentOpen) && (
          <p className="mt-4 max-w-lg text-base leading-relaxed text-pretty text-zinc-100 lg:text-lg">{t(slug + '.inviteText')}</p>
        )}
        <div data-enrollment-actions className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <EnrollmentAction {...props} besideOffers />
          {lessonCount > 0 && (
            <a className={secondary} href="#curriculum">
              {t('outlineAction')} <ArrowDown className="size-4 rotate-180" aria-hidden="true" />
            </a>
          )}
        </div>
        <Suspense fallback={null}>
          <OfferChoices {...props} />
        </Suspense>
      </div>
    </section>
  );
}

export function CourseHeader({ course, viewerAccess, products, lessonCount }: CourseHeaderProps) {
  const t = useTranslations('courseDetails');
  const catalog = useTranslations('courseCatalog');
  const slug = course.slug?.trim();
  const title = course.title?.trim() || catalog('untitled');
  const program = getProgramForCourse(slug);
  const level = getCourseLevelConfig(course.difficulty).name;
  const summary = slug === 'ai4games' || slug === 'intro2gpro' ? t(`${slug}.summary`) : course.description;
  return (
    <CourseFeature
      detail
      course={course}
      lessonCount={lessonCount ? t('lessons', { count: lessonCount }) : undefined}
      title={title}
      summary={summary}
      discipline={program ? catalog(`programs.${program.area}`) : undefined}
      level={catalog.has(`levels.${level}`) ? catalog(`levels.${level}`) : level}
    >
      <EnrollmentAction course={course} viewerAccess={viewerAccess} products={products} />
      {isPreviewSlug(slug) ? (
        <a href="#exercise" className={secondary}>
          {t('trySample')} <ArrowDown aria-hidden="true" className="size-4" />
        </a>
      ) : (
        lessonCount > 0 && (
          <a href="#curriculum" className={secondary}>
            {t('outlineAction')} <ArrowDown aria-hidden="true" className="size-4" />
          </a>
        )
      )}
      {typeof course.videoShowcaseUrl === 'string' && /^https?:\/\//i.test(course.videoShowcaseUrl) && (
        <a href={course.videoShowcaseUrl} className={`${focus} inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold hover:underline`}>
          <Play aria-hidden="true" className="size-4" />
          {t('preview')}
        </a>
      )}
    </CourseFeature>
  );
}
