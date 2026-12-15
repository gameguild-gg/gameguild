import { Suspense, use, type ReactNode } from 'react';
import { CourseArtwork } from './course-artwork';
import styles from './course-enrollment.module.css';
import { detailAnchor } from './course-practice';
import { courseFrame } from './course-sections';
import { isPreviewSlug } from '../course-picks';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Clock3,
  Play,
  Monitor,
  Languages,
  UserRoundCheck,
  Tag,
  GraduationCap,
  type LucideIcon,
} from 'lucide-react';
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
import { CoursePricingRetry } from './course-pricing-retry';
import { CourseSelectedOfferFocus } from './course-selected-offer-focus';

interface CourseHeaderProps {
  course: Program;
  viewerAccess: CourseViewerAccess | Promise<CourseViewerAccess>;
  products: Product[] | Promise<Product[] | null>;
  lessonCount: number;
  selectedOffer?: string;
}

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
const primary = `${focus} inline-flex h-auto min-h-12 max-w-full items-center justify-center gap-2 rounded-xl bg-guild-accent px-3 py-3 text-center text-sm leading-snug font-bold sm:px-5 sm:text-base whitespace-normal text-zinc-950 hover:bg-guild-hover active:bg-guild-pressed`;
const enrollmentOfferTitleId = 'enrollment-offer-title';
const selectedCourseOfferId = 'selected-course-offer';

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

function AccessAction({ course, viewerAccess: access, products: pricing, besideOffers, selectedOffer }: AccessProps & { besideOffers?: boolean }) {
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
    if (products === null) {
      return besideOffers ? (
        <CoursePricingRetry buttonClassName={primary} focusTargetId={enrollmentOfferTitleId} />
      ) : (
        <a href="#enrollment" className={primary}>
          {t('sections.enrollment')} <ArrowDown className="size-5 shrink-0" aria-hidden="true" />
        </a>
      );
    }
    const hasSelectedOffer = products.some((product) => product.id === selectedOffer);
    if (besideOffers && (hasOfferChoices(products) || hasSelectedOffer)) return null;
    if (hasSelectedOffer) {
      return (
        <a href={'#' + selectedCourseOfferId} className={primary}>
          {t('review.viewSelected')} <ArrowDown className="size-5 shrink-0" aria-hidden="true" />
        </a>
      );
    }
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
  if (!products) return null;
  const selectedProduct = access.state === 'no-access' ? products.find((product) => product.id === props.selectedOffer) : undefined;
  if (!hasOfferChoices(products) && !selectedProduct) {
    const price = priceLabel(products[0], locale, enrollment('free'));
    return (
      price && (
        <p className="mt-4 flex items-baseline justify-between gap-2">
          <span className="text-zinc-300">{t('priceLabel')}</span>
          <strong className="text-3xl font-bold tracking-tight xl:text-4xl">{price}</strong>
        </p>
      )
    );
  }
  const orderedProducts = selectedProduct ? [selectedProduct, ...products.filter((product) => product.id !== selectedProduct.id)] : products;
  return (
    <div role="group" aria-label={t('options')} className="mt-4 grid gap-3">
      {orderedProducts.map((product) => {
        const bundle = isBundle(product);
        const selected = product.id === selectedProduct?.id;
        const description = product.description && <p className="mt-2 max-w-prose text-zinc-300">{product.description}</p>;
        return (
          <div
            key={product.id}
            id={selected ? selectedCourseOfferId : undefined}
            tabIndex={selected ? -1 : undefined}
            role={selected ? 'group' : undefined}
            aria-label={selected ? product.name : undefined}
            data-selected={selected || undefined}
            className={`${focus} flex scroll-mt-2 flex-col items-start rounded-xl border border-white/15 bg-guild-panel p-4 data-selected:border-guild-accent`}
          >
            <p className="text-sm font-semibold text-guild-accent">
              {t(bundle ? 'bundle' : 'single')}
              {selected && ' · ' + t('review.selected')}
            </p>
            <h3 className="mt-2 text-xl font-bold">{product.name}</h3>
            {!selected && description}
            <p className="mt-auto pt-5 text-2xl font-bold">{priceLabel(product, locale, enrollment('free'))}</p>
            {access.state === 'no-access' && (
              <div className="mt-4">
                <EnrollmentAction course={props.course} viewerAccess={access} products={[product]} />
              </div>
            )}
            {selected && description}
            {selected && <CourseSelectedOfferFocus offerId={selectedCourseOfferId} />}
          </div>
        );
      })}
    </div>
  );
}

function OfferDetail({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 lg:py-4 min-[120rem]:py-[clamp(1rem,0.8vw,2rem)] [@media(max-height:688px)]:py-1.5">
      <dt className="flex items-center gap-2 text-zinc-300 lg:gap-3">
        <Icon className="size-[1.2em] shrink-0 text-guild-accent" aria-hidden="true" />
        <span>{label}</span>
      </dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}

export function CourseClosing({ lessonCount, ...props }: CourseHeaderProps) {
  const t = useTranslations('courseDetails');
  const catalog = useTranslations('courseCatalog');
  const { course } = props;
  const slug = course.slug?.trim();
  const curated = slug === 'ai4games' || slug === 'intro2gpro';
  const invite = curated && Boolean(course.isEnrollmentOpen);
  const level = getCourseLevelConfig(course.difficulty).name;
  const title = course.title?.trim() || catalog('untitled');
  return (
    <section id="enrollment" tabIndex={-1} className={detailAnchor + ' ' + styles.scene} aria-labelledby="enrollment-heading">
      <div className={styles.art} data-course={slug}>
        <CourseArtwork slug={slug} thumbnail={course.thumbnail} card sizes="(min-width:768px) 62vw, 100vw" />
      </div>
      <div className={courseFrame + ' ' + styles.frame}>
        <div className={styles.invitation}>
          <h2 id="enrollment-heading" className="font-bold text-balance">
            {invite ? t(slug + '.invitation') : t('closing')}
          </h2>
          {invite && (
            <p className="mt-4 max-w-[47ch] leading-relaxed text-pretty text-zinc-100 max-md:hidden lg:text-lg xl:text-xl min-[120rem]:text-[clamp(1.25rem,0.85vw,2rem)]">
              {t(slug + '.inviteText')}
            </p>
          )}
        </div>
        <div className={styles.offer}>
          <p className="text-xs font-bold uppercase tracking-widest text-guild-accent sm:text-sm min-[120rem]:text-[clamp(1rem,0.65vw,1.5rem)]">
            {t(course.isEnrollmentOpen ? 'openForEnrollment' : 'sections.enrollment')}
          </p>
          <h3
            id={enrollmentOfferTitleId}
            tabIndex={-1}
            className={`${focus} mt-2 scroll-mt-2 text-2xl font-bold leading-tight tracking-tight text-balance sm:text-3xl lg:text-4xl xl:text-[clamp(2.25rem,2.85vw,4rem)]`}
          >
            {title}
          </h3>
          <dl className="mt-4 divide-y divide-white/10 border-y border-white/10 text-sm empty:hidden lg:mt-6 lg:text-base xl:text-lg min-[120rem]:text-[clamp(1.125rem,0.8vw,1.875rem)] [@media(max-height:688px)]:mt-2">
            {course.difficulty != null && (
              <OfferDetail
                icon={ChartNoAxesColumnIncreasing}
                label={catalog('pathDetail.level')}
                value={catalog.has('levels.' + level) ? catalog('levels.' + level) : level}
              />
            )}
            {typeof course.estimatedHours === 'number' && course.estimatedHours > 0 && (
              <OfferDetail icon={Clock3} label={t('studyTime')} value={catalog('hours', { count: course.estimatedHours })} />
            )}
            {lessonCount > 0 && <OfferDetail icon={BookOpen} label={t('contentLabel')} value={t('lessons', { count: lessonCount })} />}
            {curated && <OfferDetail icon={Languages} label={t('languageLabel')} value={t('inEnglish')} />}
          </dl>
          <div data-enrollment-actions>
            <Suspense fallback={null}>
              <OfferChoices {...props} />
            </Suspense>
            <div className={styles.actions + ' mt-5 grid gap-2 empty:hidden lg:mt-7 [@media(max-height:688px)]:mt-3'}>
              <EnrollmentAction {...props} besideOffers />
            </div>
            {lessonCount > 0 && (
              <a className={secondary + ' mt-1 w-full justify-center min-[120rem]:mt-4 min-[120rem]:text-xl'} href="#curriculum">
                {t('outlineAction')} <ArrowDown className="size-4 rotate-180" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CourseHeader({ course, viewerAccess, products, lessonCount, selectedOffer }: CourseHeaderProps) {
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
      {course.isEnrollmentOpen === true && (
        <p className="flex basis-full items-center gap-2 pb-1 text-sm font-semibold text-zinc-100 sm:pb-2">
          <UserRoundCheck className="size-4 text-guild-accent" aria-hidden="true" />
          {t('openForEnrollment')}
        </p>
      )}
      <EnrollmentAction course={course} viewerAccess={viewerAccess} products={products} selectedOffer={selectedOffer} />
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
