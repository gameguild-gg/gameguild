'use client';

import { useRouter } from 'next/navigation';
import { Suspense, use, useId, useRef, useState, useTransition } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@game-guild/ui/components/dialog';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/lib/courses/actions/enrollment.actions';
import { CourseArtwork } from './course-artwork';
import { isBundle, priceLabel } from './course-offers';

type GuestProps = {
  slug: string;
  title: string;
  thumbnail?: unknown;
  products: Product[] | Promise<Product[] | null>;
  buttonClassName: string;
};

function EnrollmentOptions({ slug, products, buttonClassName, focusTitle }: GuestProps & { focusTitle: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const t = useTranslations('courseDetails');
  const enrollment = useTranslations('courseEnrollment');
  const locale = useLocale();
  const group = useId();
  const [selected, setSelected] = useState<string>();
  const offers = Array.isArray(products) ? products : use(products);
  const choice = offers?.find((product) => product.id === selected) ?? offers?.[0];
  const path = (locale === 'pt-BR' ? '/pt-BR' : '') + '/courses/' + encodeURIComponent(slug);
  const returnTo = path + (choice ? '?offer=' + encodeURIComponent(choice.id) : '') + '#enrollment';
  const redirect = '?redirectTo=' + encodeURIComponent(returnTo);
  const free = enrollment('free');
  return (
    <>
      {offers &&
        (offers.length > 1 ? (
          <fieldset className="space-y-2">
            <legend className="mb-2 text-base font-semibold">{t('options')}</legend>
            {offers.map((product) => (
              <label
                key={product.id}
                className="grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl border border-white/15 p-3 has-checked:border-guild-accent has-checked:bg-guild-accent/5"
              >
                <input
                  type="radio"
                  className="size-4 accent-guild-accent"
                  name={group}
                  value={product.id}
                  checked={choice?.id === product.id}
                  onChange={() => setSelected(product.id)}
                />
                <span>
                  <span className="block text-xs text-zinc-300">{t(isBundle(product) ? 'bundle' : 'single')}</span>
                  <span className="font-semibold">{product.name}</span>
                </span>
                <span className="font-bold">{priceLabel(product, locale, free)}</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <p className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4 font-semibold text-zinc-200">
            <span>{choice?.name ?? t('single')}</span>
            <span className="text-lg font-bold text-guild-accent">{priceLabel(choice, locale, free)}</span>
          </p>
        ))}
      {choice?.description && <p className="text-sm leading-relaxed text-zinc-300">{choice.description}</p>}
      <DialogDescription role="status" className="text-base leading-relaxed text-pretty text-zinc-200">
        {t(pending ? 'review.checking' : !offers ? 'review.unavailable' : choice && choice.price > 0 ? 'review.paid' : 'review.free')}
      </DialogDescription>
      {!offers && (
        <button
          type="button"
          aria-disabled={pending}
          onClick={() => {
            if (pending) return;
            // The retry control disappears when prices arrive. Keep focus in the dialog.
            focusTitle();
            startTransition(() => router.refresh());
          }}
          className={buttonClassName + ' w-full aria-disabled:opacity-60'}
        >
          {t('review.retry')}
        </button>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <Link
          className={
            offers
              ? buttonClassName + ' max-sm:w-full'
              : 'inline-flex min-h-11 items-center gap-2 font-semibold text-guild-accent hover:underline focus-visible:outline-2 focus-visible:outline-guild-accent'
          }
          href={'/sign-in' + redirect}
        >
          {t('review.signIn')} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          className={
            'inline-flex min-h-11 items-center justify-center font-semibold text-white hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-guild-accent ' +
            (offers ? 'max-sm:w-full' : '')
          }
          href={'/sign-up' + redirect}
        >
          {t('review.join')}
        </Link>
      </div>
    </>
  );
}

// Opening the review never writes to a cart, enrolls a learner or initiates payment.
export function GuestEnrollment(props: GuestProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const t = useTranslations('courseDetails');
  return (
    <Dialog>
      <DialogTrigger className={props.buttonClassName}>
        {t('enroll')}
        <ArrowRight className="size-5" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="dark max-h-[90dvh] gap-0 overflow-y-auto rounded-2xl border border-white/10 bg-guild-panel p-0 text-white shadow-2xl [overflow-wrap:anywhere] sm:max-w-lg"
      >
        <div className="relative isolate flex min-h-36 items-end bg-guild-footer p-5 sm:min-h-44 sm:p-7 [@media(max-height:480px)]:min-h-24">
          <div className="absolute inset-0 -z-10">
            <CourseArtwork slug={props.slug} thumbnail={props.thumbnail} title="" wide />
            <div className="absolute inset-0 bg-linear-to-t from-guild-panel via-black/60 to-transparent" />
          </div>
          <DialogClose
            aria-label={t('review.close')}
            className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-black/70 text-white hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-guild-accent"
          >
            <X className="size-5" aria-hidden="true" />
          </DialogClose>
          <div className="pt-7">
            <p className="mb-1 text-sm font-semibold text-guild-accent">{t('sections.enrollment')}</p>
            <DialogTitle ref={heading} tabIndex={-1} className="outline-none text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl">
              {props.title}
            </DialogTitle>
          </div>
        </div>
        <div className="grid gap-5 px-5 pb-5 sm:px-7 sm:pb-7">
          <Suspense
            fallback={
              <p role="status" className="py-6 text-zinc-200">
                {t('review.checking')}
              </p>
            }
          >
            <EnrollmentOptions {...props} focusTitle={() => heading.current?.focus()} />
          </Suspense>
        </div>
      </DialogContent>
    </Dialog>
  );
}
