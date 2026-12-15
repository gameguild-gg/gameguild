import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function PoliciesPage() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations('home')]);
  const pt = locale === 'pt-BR';
  return (
    <main className="bg-guild-canvas text-white">
      <div className="mx-auto max-w-3xl space-y-10 px-5 py-12 sm:py-20">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t('policies')}</h1>
        <section id="privacy" className="space-y-3">
          <h2 className="text-2xl font-semibold">{t('privacy')}</h2>
          <p className="leading-relaxed text-zinc-300">
            {pt
              ? 'Você pode ler histórias e explorar projetos públicos sem criar uma conta. Ao publicar um projeto ou uma história, confira o nome, as imagens e os links que você deseja tornar públicos.'
              : 'You can read stories and explore public projects without an account. Before publishing a project or story, check which name, images and links you want to make public.'}
          </p>
          <p className="leading-relaxed text-zinc-300">
            {pt
              ? 'Para tirar dúvidas sobre os seus dados ou solicitar uma alteração, fale com a equipe de suporte.'
              : 'Contact support with questions about your data or to request a change.'}
          </p>
          <Link className="inline-flex min-h-11 items-center font-semibold text-guild-accent hover:underline" href="/contact?topic=support">
            {t('helpDesk')}
          </Link>
        </section>
        <section id="cookies" className="space-y-3">
          <h2 className="text-2xl font-semibold">{t('cookiePolicy')}</h2>
          <p className="leading-relaxed text-zinc-300">
            {pt
              ? 'O GameGuild usa cookies para manter sua sessão. O navegador também salva suas preferências de cookies.'
              : 'GameGuild uses cookies to keep you signed in. Your browser also saves your cookie preferences.'}
          </p>
          <p className="leading-relaxed text-zinc-300">
            {pt
              ? 'Quando disponíveis, os cookies opcionais de análise ajudam a entender como as pessoas usam o site. Os de marketing medem o desempenho de campanhas. Eles ficam desativados até você aceitar. Para rever sua escolha, use “Preferências de cookies” no rodapé.'
              : 'Where available, optional analytics cookies help us understand how people use the site. Marketing cookies measure campaign performance. Both stay off until you opt in. You can change your choices under “Cookie preferences” in the footer.'}
          </p>
        </section>
        <Link href="/ethics" className="inline-flex min-h-11 items-center font-semibold text-guild-accent underline-offset-4 hover:underline">
          {t('ethics')}
        </Link>
      </div>
    </main>
  );
}
