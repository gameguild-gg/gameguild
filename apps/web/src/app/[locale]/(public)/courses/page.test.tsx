import '@testing-library/jest-dom/vitest';
import userEvent from '@testing-library/user-event';
import enMessages from '@/i18n/messages/en-US.json';
import { createTranslator, NextIntlClientProvider } from 'next-intl';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const getPublicCourseCatalogMock = vi.fn();
const publicCourseCatalogMock = vi.fn();

vi.mock('next-intl/server', () => ({
  getLocale: async () => 'en-US',
  getTranslations: async () => createTranslator({ locale: 'en-US', messages: enMessages, namespace: 'courseCatalog' }),
}));

vi.mock('@/lib/courses/services/course.service', async () => {
  const actual = await vi.importActual('@/lib/courses/services/course.service');
  return {
    ...(actual as object),
    getPublicCourseCatalog: getPublicCourseCatalogMock,
  };
});

vi.mock('@/components/courses/public-course-catalog', () => ({
  PublicCourseCatalog: ({ initialCourses }: { initialCourses: Array<{ title: string }> }) => {
    publicCourseCatalogMock(initialCourses);
    return (
      <div data-testid="public-course-catalog">
        {initialCourses.map((course) => (
          <span key={course.title}>{course.title}</span>
        ))}
      </div>
    );
  },
}));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href, ...rest }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const courseFixtures = [
  {
    id: 'course-python',
    title: 'Python Programming',
    slug: 'python',
    description: 'Students will learn Python programming fundamentals.',
    category: 'Programming',
    difficulty: 'Beginner',
    estimatedHours: 10,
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
  },
  {
    id: 'course-portfolio',
    title: 'Portfolio Development',
    slug: 'portfolio',
    description: 'Build a professional portfolio to showcase your work.',
    category: 'Design',
    difficulty: 'Beginner',
    estimatedHours: 20,
    currentEnrollments: 0,
    averageRating: 0,
    totalRatings: 0,
    isEnrollmentOpen: false,
    thumbnail: null,
    videoShowcaseUrl: null,
    visibility: 'Public',
    status: 'Published',
    maxEnrollments: null,
    enrollmentDeadline: null,
    skillsRequired: null,
    skillsProvided: null,
    programContents: null,
  },
];

const { default: CoursesPage } = await import('./page');

async function renderCoursesPage() {
  render(
    <NextIntlClientProvider locale="en-US" messages={enMessages}>
      {await CoursesPage({ searchParams: Promise.resolve({}) })}
    </NextIntlClientProvider>,
  );
}

describe('CoursesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('restores the selected feature and its keyboard position on Back', async () => {
    const previous = window.history.state as Record<string, unknown> | null;
    window.history.replaceState({ ...previous, featuredCourse: 'game-publishing' }, '');
    try {
      getPublicCourseCatalogMock.mockResolvedValue({ success: false, data: [] });
      await renderCoursesPage();
      const hero = within(screen.getByRole('region', { name: 'Featured courses' }));
      await waitFor(() => expect(hero.getByRole('heading', { level: 1, name: 'Game Publishing' })).toHaveFocus());
      await userEvent.tab();
      expect(hero.getByRole('link', { name: 'Preview' })).toHaveFocus();
      expect(window.history.state).toMatchObject({ featuredCourse: null });
    } finally {
      window.history.replaceState(previous, '');
    }
  });

  it('shows one active course and four choices, with the full directories outside the carousel', async () => {
    const items = [
      { ...courseFixtures[0], slug: 'intro2gpro', title: 'Introduction to Game Programming' },
      { ...courseFixtures[1], slug: 'ai4games', title: 'AI for Games' },
    ];
    getPublicCourseCatalogMock.mockResolvedValue({ success: true, source: 'api', data: items });
    await renderCoursesPage();

    const strip = within(screen.getByRole('region', { name: 'Featured courses' }));
    const list = within(strip.getByRole('list'));
    expect(strip.getByRole('heading', { level: 1 })).toHaveTextContent('Introduction to Game Programming');
    expect(strip.getByRole('link', { name: 'View course' })).toHaveAttribute('href', '/courses/intro2gpro');
    expect(list.getAllByRole('button')).toHaveLength(4);
    expect(list.queryByText('Introduction to Game Programming')).not.toBeInTheDocument();
    const user = userEvent.setup();
    list.getByRole('button', { name: /AI for Games/ }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(list.getAllByRole('button')[3]).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(list.getByRole('button', { name: /AI for Games/ })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(strip.getByRole('heading', { level: 1 })).toHaveFocus();
    await user.tab();
    expect(strip.getByRole('link', { name: 'View course' })).toHaveFocus();
    expect(strip.getByRole('heading', { level: 1 })).toHaveTextContent('AI for Games');
    expect(list.getByText('Introduction to Game Programming')).toBeInTheDocument();
    fireEvent.click(strip.getByRole('button', { name: 'Next feature' }));
    expect(strip.getByRole('link', { name: 'Preview' })).toHaveAttribute('href', '/courses/preview/portfolio');
    const indicators = within(strip.getByRole('group', { name: 'Featured courses' })).getAllByRole('button');
    expect(indicators).toHaveLength(5);
    expect(indicators[2]).toHaveAttribute('aria-current', 'true');
    fireEvent.click(indicators[4]);
    expect(strip.getByRole('link', { name: 'Preview' })).toHaveAttribute('href', '/courses/preview/game-publishing');
    fireEvent.keyDown(indicators[4], { key: 'ArrowRight' });
    expect(indicators[0]).toHaveAttribute('aria-current', 'true');
    fireEvent.keyDown(indicators[0], { key: 'End' });
    expect(indicators[4]).toHaveAttribute('aria-current', 'true');
    fireEvent.keyDown(indicators[4], { key: 'Home' });
    expect(indicators[0]).toHaveAttribute('aria-current', 'true');
    expect(strip.getByRole('link', { name: 'All courses' })).toHaveAttribute('href', '/courses/all');
    expect(screen.getByRole('link', { name: 'All learning paths' })).toHaveAttribute('href', '/courses/paths');
    expect(screen.getByRole('link', { name: 'All guides' })).toHaveAttribute('href', '/guides');
    expect(screen.getByRole('link', { name: 'Join the community' })).toHaveAttribute('href', '/sign-up?redirectTo=%2Fcontent-creators%2Fapply');
    expect(screen.getByRole('link', { name: 'Propose a course' })).toHaveAttribute('href', '/content-creators/apply');
    expect(publicCourseCatalogMock).not.toHaveBeenCalled();
  });

  it('pairs each practical guide with its own cover and one link', async () => {
    getPublicCourseCatalogMock.mockResolvedValue({ success: true, data: courseFixtures });
    await renderCoursesPage();

    const guides = within(screen.getByRole('region', { name: 'Practical guides' }));
    const items = guides.getAllByRole('listitem');
    expect(items).toHaveLength(4);
    for (const item of items) {
      const link = within(item).getByRole('link');
      const slug = link.getAttribute('href')?.split('/').pop();
      expect(within(link).getByAltText('')).toHaveAttribute('src', expect.stringContaining(`guide-${slug}.webp`));
      expect(within(link).getByRole('heading', { level: 3 })).toBeVisible();
    }
  });

  it('keeps published courses separate from previews and moves the filters to All courses', async () => {
    getPublicCourseCatalogMock.mockResolvedValue({ success: true, data: courseFixtures });
    const { default: AllCourses } = await import('./all/page');
    render(
      <NextIntlClientProvider locale="en-US" messages={enMessages}>
        {await AllCourses()}
      </NextIntlClientProvider>,
    );
    expect(publicCourseCatalogMock).toHaveBeenCalledWith(courseFixtures);
  });

  it('keeps the syllabus previews available without implying they are published', async () => {
    getPublicCourseCatalogMock.mockResolvedValue({ success: true, source: 'api', data: [] });

    await renderCoursesPage();

    expect(
      within(screen.getByRole('region', { name: 'Courses' }))
        .getAllByRole('link')
        .filter((a) => a.getAttribute('href')?.startsWith('/courses/preview/')),
    ).toHaveLength(5);
    expect(screen.queryByRole('link', { name: 'View course' })).not.toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Featured courses' })).getByRole('link', { name: 'Preview' })).toHaveAttribute(
      'href',
      '/courses/preview/intro2gpro',
    );
    expect(screen.getByRole('link', { name: 'My courses' })).toHaveAttribute('href', '/learn/courses');
    expect(screen.queryByText('The course catalog is temporarily unavailable')).not.toBeInTheDocument();
  });

  it('keeps the page and links available when the catalogue request fails', async () => {
    getPublicCourseCatalogMock.mockRejectedValue(new Error('Learning API unreachable'));

    await renderCoursesPage();

    const shelf = within(screen.getByRole('region', { name: 'Courses' }));
    expect(shelf.getAllByText('Course preview')).toHaveLength(5);
    expect(shelf.getByRole('link', { name: /Game Publishing/ })).toHaveAttribute('href', '/courses/preview/game-publishing');
    expect(screen.queryByText('The course catalog is temporarily unavailable')).not.toBeInTheDocument();
    expect(screen.queryByText(/Learning API unreachable/i)).not.toBeInTheDocument();
    expect(shelf.getByRole('link', { name: 'All courses' })).toHaveAttribute('href', '/courses/all');
    expect(publicCourseCatalogMock).not.toHaveBeenCalled();
  });
});
