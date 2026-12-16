import { getLocale, getTranslations } from 'next-intl/server';
import { Guides } from '../home/showcase';

export default async function GuidesPage() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations('home')]);
  return (
    <main className="bg-guild-canvas text-white">
      <div className="mx-auto max-w-[92rem] px-5 py-12 sm:px-8 md:py-20">
        <Guides locale={locale} t={t} directory />
      </div>
    </main>
  );
}
