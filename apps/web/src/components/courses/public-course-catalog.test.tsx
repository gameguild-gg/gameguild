import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import ptMessages from '@/i18n/messages/pt-BR.json';
import { coursePicks } from './course-picks';
import { useTranslations, NextIntlClientProvider } from 'next-intl';
import enMessages from '@/i18n/messages/en-US.json';
import userEvent from '@testing-library/user-event';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const filters = vi.hoisted(() => ({ query: '' }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(filters.query),
}));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

import { Link } from '@/i18n/navigation';
import { PublicCourseCatalog } from './public-course-catalog';

function renderCatalog(component: ReactNode) {
  return render(
    <NextIntlClientProvider locale="en-US" messages={enMessages}>
      {component}
    </NextIntlClientProvider>,
  );
}

function makeCourse(overrides: Record<string, unknown> = {}) {
  return {
    id: 'course-a',
    title: 'AI for Games',
    slug: 'ai4games',
    description: 'Build believable game agents.',
    category: 'gamedevelopment',
    difficulty: 'Advanced',
    estimatedHours: 40,
    currentEnrollments: 0,
    averageRating: 0,
    totalRatings: 0,
    isEnrollmentOpen: true,
    thumbnail: null,
    videoShowcaseUrl: null,
    visibility: 'Public',
    status: 'Published',
    maxEnrollments: null,
    enrollmentDeadline: null,
    skillsRequired: null,
    skillsProvided: null,
    programContents: null,
    ...overrides,
  };
}

const courseFixtures = [
  makeCourse(),
  makeCourse({
    id: 'course-b',
    title: 'Intro to Game Programming',
    slug: 'intro2gpro',
    description: 'Programming foundations for game development.',
    category: 'design',
    difficulty: 'Beginner',
    estimatedHours: 60,
    isEnrollmentOpen: false,
  }),
];

describe('PublicCourseCatalog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    filters.query = '';
  });

  it('renders the course thumbnail through the real Next image component', () => {
    renderCatalog(<PublicCourseCatalog initialCourses={[makeCourse({ thumbnail: '/course-cover.svg' })]} />);

    expect(screen.getByRole('link', { name: 'AI for Games' }).querySelector('img')).toHaveAttribute('src', expect.stringMatching(/\/course-cover\.svg$/));
  });

  it('distinguishes localized previews and puts retry before the results', async () => {
    const user = userEvent.setup();
    function PreviewCatalog() {
      const t = useTranslations('courseCatalog');
      return <PublicCourseCatalog initialCourses={[]} previews={coursePicks([], t)} notice={<Link href="/courses/all">{t('retry')}</Link>} />;
    }
    render(
      <NextIntlClientProvider locale="pt-BR" messages={ptMessages}>
        <PreviewCatalog />
      </NextIntlClientProvider>,
    );
    expect(screen.getByText('5 prévias de curso')).toBeVisible();
    expect(screen.getAllByRole('link')[0]).toHaveTextContent('Tentar de novo');
    await user.click(screen.getByRole('button', { name: 'Filtros' }));
    const program = screen.getByRole('combobox', { name: 'Programa' });
    expect(program).toHaveTextContent('IA e sistemas');
    expect(program).toHaveTextContent('Programação');
    await user.selectOptions(program, 'game-ai-systems');
    expect(screen.getByText('1 prévia de curso')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Redefinir filtros' }));
    expect(screen.getByText('5 prévias de curso')).toBeVisible();
  });

  it('reveals the filter controls on demand', async () => {
    renderCatalog(<PublicCourseCatalog initialCourses={courseFixtures} />);

    expect(screen.getByRole('searchbox', { name: /search courses by title, tool, or outcome/i })).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Filters' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('combobox', { name: 'Program' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Discipline' })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'AI for Games' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Intro to Game Programming' })).toBeInTheDocument();
    expect(screen.getByText('2 matching courses')).toBeInTheDocument();
  });

  it('honors a programme deep link and resets after selecting all programmes', async () => {
    const user = userEvent.setup();
    filters.query = 'program=game-programming-foundations';
    renderCatalog(<PublicCourseCatalog initialCourses={courseFixtures} />);

    const program = screen.getByRole('combobox', { name: 'Program' });
    expect(program).toHaveValue('game-programming-foundations');
    expect(screen.getByText('1 matching course')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Intro to Game Programming' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'AI for Games' })).not.toBeInTheDocument();

    await user.selectOptions(program, 'all');
    expect(screen.getByText('2 matching courses')).toBeInTheDocument();
  });

  it('shows a distinct empty state when no courses are published yet', () => {
    renderCatalog(<PublicCourseCatalog initialCourses={[]} />);

    expect(screen.getByText('No courses are published yet.')).toBeInTheDocument();
    expect(screen.queryByText('No courses match these filters.')).not.toBeInTheDocument();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('shows a no-match empty state with a working clear-filters action', async () => {
    const user = userEvent.setup();
    renderCatalog(<PublicCourseCatalog initialCourses={courseFixtures} />);

    const search = screen.getByRole('searchbox', { name: /search courses/i });
    await user.type(search, 'unmatched-discipline');

    expect(screen.getByText('0 matching courses')).toBeInTheDocument();
    expect(screen.getByText('No courses match these filters.')).toBeInTheDocument();
    expect(screen.queryByText('No courses are published yet.')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear filters/i }));

    expect(screen.getByText('2 matching courses')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'AI for Games' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Intro to Game Programming' })).toBeInTheDocument();
  });

  it('offers a reset action while filters are active', async () => {
    const user = userEvent.setup();
    renderCatalog(<PublicCourseCatalog initialCourses={courseFixtures} />);

    expect(screen.queryByRole('button', { name: /reset filters/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Program' }), 'game-ai-systems');

    const resetButton = screen.getByRole('button', { name: /reset filters/i });
    await user.click(resetButton);

    expect(screen.getByText('2 matching courses')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Program' })).toHaveValue('all');
  });
});
