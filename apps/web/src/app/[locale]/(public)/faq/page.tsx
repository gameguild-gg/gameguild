import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { joinUrl } from '../home/showcase';

export default async function FaqPage() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations('home')]);
  const pt = locale === 'pt-BR';
  const entries = [
    [
      pt ? 'Preciso de uma conta para ler histórias?' : 'Do I need an account to read stories?',
      pt
        ? 'Você pode ler publicações e guias sem fazer login. Entre na sua conta para comentar quando os comentários estiverem abertos.'
        : 'You can read public posts and guides as a guest. Sign in to join the discussion when comments are open.',
      t('browse'),
      '/blogs',
    ],
    [
      pt ? 'Como compartilho meu jogo?' : 'How do I share my game?',
      pt
        ? 'Crie um projeto no seu espaço de trabalho. Revise a descrição, os links e a visibilidade antes de publicar.'
        : 'Create a project in your workspace. Review the description, links and visibility before you publish.',
      t('prepareGame'),
      joinUrl(locale, '/workspace/projects/new'),
    ],
    [
      pt ? 'Como participo de um teste?' : 'How do I join a playtest?',
      pt
        ? 'Abra o evento no Testing Lab e escolha um horário com vagas. Entre na sua conta para confirmar a inscrição.'
        : 'Open an event in the Testing Lab and choose a slot with space for testers. Sign in to confirm your registration.',
      t('schedule'),
      '/testing-lab',
    ],
    [
      pt ? 'Onde encontro vagas em estúdios?' : 'Where do I find studio jobs?',
      pt
        ? 'Busque por cargo, estúdio ou local. Cada vaga leva ao site do estúdio para a candidatura.'
        : 'Search by role, studio or location. Each listing takes you to the studio to apply.',
      t('allJobs'),
      '/jobs',
    ],
    [
      pt ? 'Como peço ajuda?' : 'How can I get help?',
      pt
        ? 'Informe qual página você estava usando e o que aconteceu. Não envie senhas nem códigos de acesso.'
        : 'Tell us which page you were using and what happened. Leave out passwords and sign-in codes.',
      t('contact'),
      '/contact?topic=support',
    ],
  ];
  return (
    <main className="bg-guild-canvas text-white">
      <div className="mx-auto max-w-3xl px-5 py-12 sm:py-20">
        <h1 className="mb-8 text-4xl font-bold tracking-tight text-balance sm:text-5xl">{pt ? 'Perguntas frequentes' : 'Frequently asked questions'}</h1>
        {entries.map(([question, answer, label, href]) => (
          <details key={question} className="border-t border-white/15 py-2">
            <summary className="cursor-pointer py-4 text-xl font-semibold marker:text-guild-accent">{question}</summary>
            <p className="leading-relaxed text-zinc-300">{answer}</p>
            <Link href={href} className="mt-2 inline-flex min-h-11 items-center font-semibold text-guild-accent hover:underline">
              {label}
            </Link>
          </details>
        ))}
      </div>
    </main>
  );
}
