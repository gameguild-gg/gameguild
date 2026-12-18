import { describe, expect, it, vi } from 'vitest';
import { SITE_BASE_URL } from '@/lib/seo';
import { generateMetadata } from './page';

vi.mock('next-intl/server', () => ({
  getTranslations: async ({ locale, namespace }: { locale: string; namespace: 'courseCatalog' }) => {
    const { createTranslator } = await import('next-intl');
    const messages = locale === 'pt-BR' ? await import('@/i18n/messages/pt-BR.json') : await import('@/i18n/messages/en-US.json');
    return createTranslator({ locale, namespace, messages: messages.default });
  },
}));

describe('courseCatalog metadata', () => {
  it.each([
    ['en-US', 'Courses in game development — GameGuild', 'Explore courses in game programming and AI.'],
    ['pt-BR', 'Cursos de desenvolvimento de jogos — GameGuild', 'Conheça os cursos de programação e inteligência artificial para jogos.'],
  ])('localizes titles, descriptions and canonical URLs for %s', async (locale, title, description) => {
    const metadata = await generateMetadata({ params: Promise.resolve({ locale }) });
    const en = SITE_BASE_URL + '/courses';
    const pt = SITE_BASE_URL + '/pt-BR/courses';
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
