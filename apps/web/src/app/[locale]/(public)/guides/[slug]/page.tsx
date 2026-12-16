import { ArrowLeft, ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Cover } from '../../home/cover';
import { fieldGuides } from '../data';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const guide = fieldGuides(locale).find((item) => item.slug === slug);
  if (!guide) notFound();
  return { title: guide.title, description: guide.intro };
}

export default async function GuidePage({ params }: Props) {
  const [{ locale, slug }, t] = await Promise.all([params, getTranslations('home')]);
  const guides = fieldGuides(locale);
  const index = guides.findIndex((item) => item.slug === slug);
  const guide = guides[index];
  if (!guide) notFound();
  const next = guides[(index + 1) % guides.length];
  return (
    <main className="bg-guild-canvas text-white">
      <article className="mx-auto max-w-4xl px-5 py-8 sm:px-8 sm:py-14">
        <Link href="/#guides" className="inline-flex min-h-11 items-center gap-2 text-guild-accent underline-offset-4 hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t('backGuides')}
        </Link>
        <div className="my-8 sm:my-12">
          <p className="text-sm font-semibold text-guild-accent">
            {t('guidesShort')} / {guide.topic}
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-balance sm:text-6xl">{guide.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-300 sm:text-xl">{guide.intro}</p>
        </div>
        <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-zinc-900 sm:aspect-[2/1]">
          <Cover fallback={guide.cover} featured />
        </div>
        <div className="mx-auto max-w-2xl">
          <ol className="my-12 space-y-10">
            {guide.steps.map(([title, body], i) => (
              <li key={title}>
                <h2 className="text-2xl font-semibold tracking-tight">
                  <span className="mr-3 font-mono text-lg text-guild-accent">0{i + 1}</span>
                  {title}
                </h2>
                <p className="mt-3 text-lg leading-relaxed text-zinc-300">{body}</p>
              </li>
            ))}
          </ol>
          <section className="mb-10">
            <h2 className="text-2xl font-semibold tracking-tight">{t('mistakes')}</h2>
            <p className="mt-3 text-lg leading-relaxed text-zinc-300">{guide.mistakes}</p>
          </section>
          <section className="border-l-2 border-guild-accent pl-6">
            <h2 className="text-xl font-semibold">{t('tryIt')}</h2>
            <p className="mt-2 text-lg leading-relaxed text-zinc-300">{guide.exercise}</p>
          </section>
          <Link href={next.href} className="group mt-14 flex items-center justify-between gap-4 border-t border-white/15 py-8 hover:text-guild-accent">
            <div>
              <span className="text-sm font-medium text-guild-accent">{t('nextGuide')}</span>
              <p className="mt-2 text-xl font-semibold">{next.title}</p>
            </div>
            <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </main>
  );
}
