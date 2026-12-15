import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ContentCreatorApplicationWizard } from '@/components/content-creators/content-creator-application-wizard';
import { textLink } from '../../courses/discovery';

export default function ContentCreatorApplyPage() {
  const t = useTranslations('creatorApplication');
  return (
    <main className="dark bg-guild-canvas text-white [color-scheme:dark]">
      <div className="mx-auto w-full max-w-3xl px-4 pt-4 pb-12 sm:px-6 sm:pt-8 sm:pb-20">
        <Link href="/content-creators" className={textLink}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('backLink')}
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{t('title')}</h1>
        <p className="mt-3 mb-6 max-w-prose leading-relaxed text-pretty text-zinc-300">{t('intro')}</p>
        <ContentCreatorApplicationWizard />
      </div>
    </main>
  );
}
