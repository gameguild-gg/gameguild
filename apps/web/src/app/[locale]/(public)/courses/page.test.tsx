import '@testing-library/jest-dom/vitest';
import enMessages from '@/i18n/messages/en-US.json';
import { createTranslator } from 'next-intl';
import { render, screen } from '@testing-library/react';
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

describe('CoursesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the course introduction and passes live courses to the catalogue', async () => {
    getPublicCourseCatalogMock.mockResolvedValue({ success: true, source: 'api', data: courseFixtures });

    render(await CoursesPage());

    expect(screen.getByRole('heading', { level: 1, name: 'Learn game development' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse courses' })).toHaveAttribute('href', '#catalog');
    expect(screen.getByRole('link', { name: 'My enrolled courses' })).toHaveAttribute('href', '/learn/courses');
    expect(publicCourseCatalogMock).toHaveBeenCalledWith(courseFixtures);
  });

  it('passes a verified empty catalogue to the filters without substituting sample courses', async () => {
    getPublicCourseCatalogMock.mockResolvedValue({ success: true, source: 'api', data: [] });

    render(await CoursesPage());

    expect(publicCourseCatalogMock).toHaveBeenCalledWith([]);
    expect(screen.queryByText('The course catalog is temporarily unavailable')).not.toBeInTheDocument();
  });

  it('keeps the page and links available when the catalogue request fails', async () => {
    getPublicCourseCatalogMock.mockRejectedValue(new Error('Learning API unreachable'));

    render(await CoursesPage());

    expect(screen.getByRole('heading', { name: 'The course catalog is temporarily unavailable' })).toBeInTheDocument();
    expect(screen.queryByText(/Learning API unreachable/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Try again' })).toHaveAttribute('href', '/courses#catalog');
    expect(publicCourseCatalogMock).not.toHaveBeenCalled();
  });
});
