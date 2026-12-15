import { describe, expect, it, vi } from 'vitest';

import { SITE_BASE_URL } from '@/lib/seo';
import { PUBLIC_PROGRAM_PACKAGES } from '@/lib/courses/public-programs';

import { generateMetadata } from './page';

vi.mock('next-intl/server', () => ({
  getTranslations: async ({ locale, namespace }: { locale: string; namespace: 'courseCatalog' }) => {
    const { createTranslator } = await import('next-intl');
    const messages = locale === 'pt-BR' ? await import('@/i18n/messages/pt-BR.json') : await import('@/i18n/messages/en-US.json');
    return createTranslator({ locale, namespace, messages: messages.default });
  },
}));

describe('program detail metadata', () => {
  it('has unique title, canonical, and hreflang alternates', async () => {
    const program = PUBLIC_PROGRAM_PACKAGES[0];
    expect(program).toBeDefined();
    const slug = typeof program.slug === 'string' ? program.slug : String(program.slug);
    const metadata = await generateMetadata({ params: Promise.resolve({ program: slug, locale: 'en-US' }) });

    expect((metadata.title as { absolute: string }).absolute).toContain('— GameGuild');
    expect(String(metadata.title)).not.toBe('GameGuild');
    expect(metadata.alternates?.canonical).toBe(`${SITE_BASE_URL}/programs/${slug}`);
    const languages = metadata.alternates?.languages as Record<string, string>;
    expect(languages['en-US']).toBe(`${SITE_BASE_URL}/programs/${slug}`);
    expect(languages['pt-BR']).toBe(`${SITE_BASE_URL}/pt-BR/programs/${slug}`);
    const portuguese = await generateMetadata({ params: Promise.resolve({ program: slug, locale: 'pt-BR' }) });
    expect(portuguese).toMatchObject({ title: { absolute: 'Inteligência artificial — GameGuild' }, alternates: { canonical: languages['pt-BR'] } });
    expect(languages['x-default']).toBe(`${SITE_BASE_URL}/programs/${slug}`);
  });
});
