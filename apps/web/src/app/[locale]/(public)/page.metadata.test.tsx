import { describe, expect, it, vi } from 'vitest';
import { SITE_BASE_URL } from '@/lib/seo';
import { generateMetadata } from './page';

vi.mock('next-intl/server', () => ({
  getTranslations: async ({ locale, namespace }: { locale: string; namespace: 'home' }) => {
    const { createTranslator } = await import('next-intl');
    const messages = locale === 'pt-BR' ? await import('@/i18n/messages/pt-BR.json') : await import('@/i18n/messages/en-US.json');
    return createTranslator({ locale, namespace, messages: messages.default });
  },
}));

describe('home metadata', () => {
  it.each([
    [
      'en-US',
      'GameGuild — Stories and projects from game makers',
      'Read devlogs, discover games in development, join playtests, and learn from other game makers.',
    ],
    [
      'pt-BR',
      'GameGuild — Histórias e projetos de quem cria jogos',
      'Leia diários de desenvolvimento, descubra jogos em criação, participe de testes e aprenda com a comunidade.',
    ],
  ])('localizes titles, descriptions and canonical URLs for %s', async (locale, title, description) => {
    const metadata = await generateMetadata({ params: Promise.resolve({ locale }) });
    const en = SITE_BASE_URL;
    const pt = SITE_BASE_URL + '/pt-BR';
    const canonical = locale === 'pt-BR' ? pt : en;
    expect(metadata).toMatchObject({
      title: { absolute: title },
      description,
      openGraph: { title, description, url: canonical },
      twitter: { title, description },
      alternates: { canonical, languages: { 'en-US': en, 'pt-BR': pt, 'x-default': en } },
    });
  });
});
