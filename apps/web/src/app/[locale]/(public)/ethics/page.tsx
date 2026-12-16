import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function EthicsPage() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations('home')]);
  const pt = locale === 'pt-BR';
  const values = pt
    ? [
        [
          'Acolha quem está começando',
          'Ofereça a quem publica o primeiro protótipo o mesmo respeito que você teria com uma equipe experiente. Não toleramos assédio, discriminação nem ataques pessoais.',
        ],
        ['Dê feedback com cuidado', 'Descreva o que tentou fazer, o que esperava e o que aconteceu. Faça perguntas antes de sugerir mudanças.'],
        [
          'Respeite a autoria e a privacidade',
          'Dê crédito a quem contribuiu. Peça permissão antes de compartilhar uma versão privada, uma conversa ou uma gravação de teste.',
        ],
        [
          'Assuma a responsabilidade',
          'Se você magoar alguém, ouça, peça desculpas e corrija o que puder. Para relatar um problema, fale com o suporte em particular.',
        ],
      ]
    : [
        [
          'Welcome newcomers',
          'Give someone sharing a first prototype the same respect you would give an experienced team. Harassment, discrimination and personal attacks have no place here.',
        ],
        ['Give useful feedback', 'Describe what you tried, what you expected and what happened. Ask questions before suggesting changes.'],
        ['Respect ownership and privacy', 'Credit everyone who contributed. Ask before sharing a private build, a conversation or a playtest recording.'],
        ['Take responsibility', 'If you hurt someone, listen, apologize and make what repairs you can. To report a concern, contact support privately.'],
      ];
  return (
    <main className="bg-guild-canvas text-white">
      <article className="mx-auto max-w-3xl space-y-8 px-5 py-12 sm:py-20">
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">{t('ethics')}</h1>
        {values.map(([title, description]) => (
          <section key={title}>
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-3 leading-relaxed text-zinc-300">{description}</p>
          </section>
        ))}
        <div className="flex flex-wrap gap-x-8 font-semibold text-guild-accent">
          <a className="inline-flex min-h-11 items-center hover:underline" href="https://github.com/gameguild-gg/gameguild/blob/HEAD/CODE_OF_CONDUCT.md">
            {pt ? 'Código de conduta' : 'Code of conduct'}
          </a>
          <Link className="inline-flex min-h-11 items-center hover:underline" href="/contact?topic=support">
            {t('helpDesk')}
          </Link>
        </div>
      </article>
    </main>
  );
}
