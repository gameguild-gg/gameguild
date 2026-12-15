import '@testing-library/jest-dom/vitest';
import { render as renderView, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ImgHTMLAttributes, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { CourseShowcase } from '@/lib/courses/public-programs';
import { CoursePreview } from './course-preview';
import { isPreviewSlug, previewCovers } from '../course-picks';
import { CourseLandingPage } from './course-landing-page';
import { NextIntlClientProvider } from 'next-intl';
import messages from '@/i18n/messages/en-US.json';
import ptMessages from '@/i18n/messages/pt-BR.json';

function render(child: ReactNode, locale = 'en-US') {
  return renderView(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt-BR' ? ptMessages : messages}>
      {child}
    </NextIntlClientProvider>,
  );
}

type MockImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  alt: string;
  src: string;
  fill?: boolean;
  unoptimized?: boolean;
  priority?: boolean;
};

vi.mock('next/image', () => ({
  default: (props: MockImageProps) => {
    const { alt, unoptimized, ...imageProps } = props;
    delete imageProps.fill;
    delete imageProps.priority;

    return <img alt={alt} data-unoptimized={unoptimized ? 'true' : 'false'} {...imageProps} />;
  },
}));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href, ...rest }: { children: ReactNode; href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('./course-self-enroll-button', () => ({
  CourseSelfEnrollButton: ({ courseSlug }: { courseSlug: string }) => <button type="button">Enroll in {courseSlug}</button>,
}));

vi.mock('./course-checkout-button', () => ({
  CourseCheckoutButton: ({ courseSlug, products }: { courseSlug: string; products: Array<{ name: string }> }) => (
    <button type="button">
      Checkout {courseSlug} with {products[0]?.name}
    </button>
  ),
}));

// The live catalog only serves showcases for courses that exist in production
// (ai4games, intro2gpro), and neither has projects/journey data. The gallery
// and journey rendering paths are covered through this fixture showcase, keyed
// to the advancedAiCourse slug below ("advanced-ai-fixture").
vi.mock('@/lib/courses/public-programs', async () => {
  const actual = await vi.importActual<typeof import('@/lib/courses/public-programs')>('@/lib/courses/public-programs');

  const advancedAiShowcase: CourseShowcase = {
    slug: 'advanced-ai-fixture',
    programSlug: 'game-ai-systems',
    headline: 'Push beyond fundamentals into tactical AI, influence maps, and production-minded behavior systems.',
    studioPrompt: 'A deeper AI sequence for students ready to reason about spatial data, tactical choices, and advanced systems.',
    projectResult: 'A tactical AI prototype using influence, scoring, or advanced decision-making techniques.',
    instructorModel: 'Advanced technical walkthroughs with implementation details and portfolio framing.',
    portfolioProof: 'A stronger systems artifact for gameplay programming and technical design portfolios.',
    outcomes: [
      'Design influence-map data that helps agents evaluate danger, pressure, and opportunity.',
      'Build tactical scoring rules that choose actions from readable gameplay constraints.',
      'Combine advanced agent behaviors into a prototype that feels intentional instead of scripted.',
      'Document systems clearly enough for a portfolio review or technical interview.',
    ],
    prerequisites: ['Prior game programming practice', 'Basic AI/pathfinding familiarity', 'Comfort debugging systems'],
    projects: [
      {
        title: 'Influence-map arena',
        summary: 'Build a tactical top-down scenario where agents read pressure, danger, cover, and opportunity from a spatial influence layer.',
        image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1400&h=900&fit=crop',
        skills: ['Influence maps', 'Spatial reasoning', 'Debug overlays'],
        deliverable: 'A playable arena with visualized influence values and a written note explaining how the map changes agent behavior.',
        moduleLabel: 'Project 01',
      },
      {
        title: 'Decision scoring encounter',
        summary: 'Prototype an encounter where AI chooses movement, attack, retreat, or support behaviors from transparent utility scores.',
        image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1400&h=900&fit=crop',
        skills: ['Utility AI', 'Tactical scoring', 'Behavior debugging'],
        deliverable: 'A score-driven behavior loop with inspector output that makes each action choice reviewable.',
        moduleLabel: 'Project 02',
      },
      {
        title: 'Prototype polish pass',
        summary: 'Package the final AI prototype with readable tuning controls, gameplay framing, and a portfolio-ready implementation breakdown.',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1400&h=900&fit=crop',
        skills: ['Tuning controls', 'Portfolio framing', 'Technical writing'],
        deliverable: 'A short technical case study and recorded walkthrough that show the system, constraints, and tradeoffs.',
        moduleLabel: 'Project 03',
      },
    ],
    journey: [
      {
        label: '01',
        title: 'Spatial reasoning map',
        body: 'Model the tactical space, decide which signals matter, and create a readable influence-map debug view.',
        checkpoint: 'A map overlay that exposes danger, pressure, and opportunity values.',
        projectTitle: 'Influence-map arena',
      },
      {
        label: '02',
        title: 'Action scoring rules',
        body: 'Turn tactical context into weighted scores that explain why an agent moves, attacks, retreats, or waits.',
        checkpoint: 'A scoring table that can be inspected while the encounter runs.',
        projectTitle: 'Decision scoring encounter',
      },
      {
        label: '03',
        title: 'Behavior composition',
        body: 'Combine movement, targeting, and tactical preferences into an encounter that reads as intentional play.',
        checkpoint: 'A playable prototype with at least two distinct agent responses.',
        projectTitle: 'Decision scoring encounter',
      },
      {
        label: '04',
        title: 'Stress test and tune',
        body: 'Change scenario conditions, test failure cases, and tune weights so the AI remains legible under pressure.',
        checkpoint: 'A tuning pass with notes on what changed and why.',
        projectTitle: 'Prototype polish pass',
      },
      {
        label: '05',
        title: 'Portfolio-ready AI breakdown',
        body: 'Package the final build with diagrams, implementation notes, and a concise explanation of design tradeoffs.',
        checkpoint: 'A publishable case-study outline plus final prototype walkthrough.',
        projectTitle: 'Prototype polish pass',
      },
    ],
    faq: [
      {
        question: 'Should I take AI for Games first?',
        answer: 'It is recommended unless you already have implementation experience with game AI fundamentals.',
      },
      {
        question: 'What makes this advanced?',
        answer: 'The work emphasizes layered decision systems, spatial reasoning, and technical tradeoffs.',
      },
    ],
  };

  return {
    ...actual,
    getCourseShowcase: (courseSlug: string | null | undefined) => (courseSlug === advancedAiShowcase.slug ? advancedAiShowcase : null),
  };
});

const advancedAiCourse = {
  id: 'advanced-ai-fixture-program-1',
  title: 'Advanced Game AI',
  description:
    'Master advanced AI techniques for game development, including finite state machines, behavior trees, utility AI, minimax search, Monte Carlo methods, and production AI patterns.',
  slug: 'advanced-ai-fixture',
  thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1400&h=900&fit=crop',
  estimatedHours: 60,
  category: 'GameDevelopment',
  difficulty: 'Intermediate',
  isEnrollmentOpen: true,
  visibility: 'Public',
  status: 'Published',
  programContents: null,
};

describe('CoursePreview', () => {
  it.each(Object.keys(previewCovers))('connects the interactive %s preview to its own outline and exercise', async (slug) => {
    if (!isPreviewSlug(slug)) throw new Error('Unexpected preview slug');
    render(<CoursePreview slug={slug} />);
    const copy = messages.courseDetails.practice[slug];
    const outline = screen.getByRole('region', { name: 'Course outline' });
    const exercise = screen.getByRole('region', { name: copy.title });
    expect(screen.getByRole('link', { name: 'View outline' })).toHaveAttribute('href', '#' + outline.id);
    expect(screen.getByRole('link', { name: 'Try it' })).toHaveAttribute('href', '#' + exercise.id);
    expect(outline.querySelectorAll('details[open]')).toHaveLength(1);
    expect(outline.querySelectorAll('details')).toHaveLength(3);
    await userEvent.click(within(outline).getByText(copy.sections[1].title));
    expect(outline.querySelectorAll('details[open]')).toHaveLength(2);
    expect(within(exercise).getByText(copy.example)).not.toBeVisible();
    await userEvent.click(within(exercise).getByText('See an example'));
    expect(within(exercise).getByText(copy.example)).toBeVisible();
    expect(screen.getByText(messages.courseCatalog.previewNotice)).toBeVisible();
    expect(screen.queryByRole('link', { name: /sign in to enroll/i })).toBeNull();
    const others = screen.getByRole('region', { name: 'More course previews' });
    expect(others.querySelectorAll('a[href^="/courses/preview/"]')).toHaveLength(3);
    expect(others.querySelector('a[href="/courses/preview/' + slug + '"]')).toBeNull();
  });

  it('links the localized preview navigation to the sections in reading order', () => {
    render(<CoursePreview slug="python" />, 'pt-BR');
    const nav = screen.getByRole('navigation', { name: 'Seções do curso' });
    const ids = within(nav)
      .getAllByRole('link')
      .slice(0, -1)
      .map((link) => link.getAttribute('href')?.slice(1));
    expect(ids).toEqual(['overview', 'curriculum', 'exercise', 'more']);
    expect([...document.querySelectorAll('section[id]')].map((el) => el.id)).toEqual(ids);
    expect(within(nav).getByRole('link', { name: 'Tópicos' })).toHaveAttribute('href', '#curriculum');
  });

  it('makes a temporary outage explicit and offers a retry of the localized course', () => {
    render(<CoursePreview slug="ai4games" retryHref="/pt-BR/courses/ai4games" />, 'pt-BR');
    expect(screen.getByText(ptMessages.courseDetails.offline)).toBeVisible();
    expect(screen.getByRole('link', { name: ptMessages.courseCatalog.retry })).toHaveAttribute('href', '/pt-BR/courses/ai4games');
    expect(screen.getByRole('link', { name: /Trilha de aprendizado/ })).toHaveTextContent('Inteligência artificial');
    expect(screen.queryByText(ptMessages.courseCatalog.previewNotice)).toBeNull();
  });
});

describe('CourseLandingPage', () => {
  it('keeps distinct recommendations after the course and skips the current course', () => {
    const other = { ...advancedAiCourse, slug: 'second', title: 'Second course' };
    render(<CourseLandingPage course={advancedAiCourse} viewerAccess={{ state: 'signed-out' }} relatedCourses={[advancedAiCourse, other, other]} />);
    const strip = screen.getByRole('region', { name: 'Other featured courses' });
    expect(strip.previousElementSibling).toHaveAttribute('id', 'faq');
    expect(
      within(strip)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/courses/second', '/courses/all']);
  });

  it('keeps the localized return path and lists every lesson once in published order', async () => {
    const lessons = [
      { id: 'art', parentId: 'module', sortOrder: 3, title: 'Art', estimatedMinutes: 30 },
      { id: 'start', parentId: 'module', sortOrder: 1, title: 'Getting started' },
    ];
    render(
      <CourseLandingPage
        course={{
          ...advancedAiCourse,
          slug: 'intro2gpro',
          thumbnail: 'https://placehold.co/300x200',
          programContents: [...lessons, { id: 'module', title: 'Week 01', children: lessons }],
        }}
        viewerAccess={{ state: 'signed-out' }}
      />,
      'pt-BR',
    );
    expect(screen.getByRole('link', { name: 'Entrar para me inscrever' })).toHaveAttribute('href', '/sign-in?redirectTo=%2Fpt-BR%2Fcourses%2Fintro2gpro');
    expect(screen.getByAltText(advancedAiCourse.title)).toHaveAttribute('src', '/assets/images/course-programming.webp');
    const outline = screen.getByRole('region', { name: 'Conteúdo do curso' });
    expect(
      within(outline)
        .getAllByRole('listitem')
        .map((row) => row.textContent),
    ).toEqual(['Getting started', 'Art30 min']);
    expect(screen.queryByRole('region', { name: 'Galeria de projetos' })).not.toBeInTheDocument();
    await userEvent.click(within(outline).getByText('Semana 01'));
    expect(within(outline).getByText('Art')).not.toBeVisible();
  });

  it('shows the published topic before expanding the week and counts lessons once', async () => {
    render(
      <CourseLandingPage
        course={{
          ...advancedAiCourse,
          slug: 'ai4games',
          programContents: [
            { id: 'first', title: 'Week 01', children: [{ title: 'Course Syllabus' }] },
            { id: 'second', title: 'Week 02', children: [{ title: 'Week 02: Flocking Behavior' }] },
          ],
        }}
        viewerAccess={{ state: 'signed-out' }}
      />,
    );
    expect(screen.getByText('Flocking behavior')).toBeVisible();
    expect(screen.getByText('Week 02: Flocking Behavior')).not.toBeVisible();
    expect(screen.getByText(/2 lessons/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'View outline' })).toHaveAttribute('href', '#curriculum');
    const nav = screen.getByRole('navigation', { name: 'Course sections' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(['#overview', '#curriculum', '#exercise', '#faq', '#course-top']);
    await userEvent.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(screen.getByText('Week 02: Flocking Behavior')).toBeVisible();
    expect(document.querySelector('#exercise details')).not.toHaveAttribute('open');
    await userEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(screen.getByText('Course Syllabus')).not.toBeVisible();
  });

  it('only offers enrollment to an eligible viewer', () => {
    render(<CourseLandingPage course={{ ...advancedAiCourse, isEnrollmentOpen: false }} viewerAccess={{ state: 'no-access' }} />);
    expect(screen.getByText('Enrollment closed')).toBeVisible();
    expect(screen.queryByRole('button', { name: /enroll/i })).not.toBeInTheDocument();
  });
  it('renders a project gallery and checkpoint-based course journey for advanced AI', () => {
    const course = advancedAiCourse;

    render(<CourseLandingPage course={course} viewerAccess={{ state: 'signed-out' }} />);

    const projectGallery = screen.getByRole('region', {
      name: /project gallery/i,
    });
    expect(
      within(projectGallery).getByRole('heading', {
        name: /Influence-map arena/i,
      }),
    ).toBeInTheDocument();
    expect(
      within(projectGallery).getByRole('button', {
        name: /Decision scoring encounter/i,
      }),
    ).toBeInTheDocument();
    expect(
      within(projectGallery).getByRole('button', {
        name: /Prototype polish pass/i,
      }),
    ).toBeInTheDocument();
    expect(within(projectGallery).getAllByText(/Deliverable/i)).toHaveLength(3);

    const courseJourney = screen.getByRole('region', {
      name: /course journey/i,
    });
    expect(within(courseJourney).getAllByText(/Checkpoint output/i)).toHaveLength(5);
    expect(within(courseJourney).getByText(/Spatial reasoning map/i)).toBeInTheDocument();
    expect(within(courseJourney).getByText(/Portfolio-ready AI breakdown/i)).toBeInTheDocument();
  });

  it('keeps the decorative hero media behind interactive enrollment controls', () => {
    render(<CourseLandingPage course={advancedAiCourse} viewerAccess={{ state: 'signed-out' }} />);

    expect(screen.getByAltText('Advanced Game AI').parentElement).toHaveClass('pointer-events-none');
    expect(screen.getAllByRole('link', { name: /sign in to enroll/i })).not.toHaveLength(0);
  });

  it('lets students move through the project gallery', async () => {
    const user = userEvent.setup();
    const course = advancedAiCourse;

    render(<CourseLandingPage course={course} viewerAccess={{ state: 'signed-out' }} />);

    const projectGallery = screen.getByRole('region', {
      name: /project gallery/i,
    });
    expect(
      within(projectGallery).getByRole('button', {
        name: /Influence-map arena/i,
      }),
    ).toHaveAttribute('aria-current', 'true');

    await user.click(
      within(projectGallery).getByRole('button', {
        name: /show next project/i,
      }),
    );

    expect(
      within(projectGallery).getByRole('button', {
        name: /Decision scoring encounter/i,
      }),
    ).toHaveAttribute('aria-current', 'true');
  });

  it('prefers dashboard-editable skills over static showcase outcomes', () => {
    const course = advancedAiCourse;

    render(
      <CourseLandingPage
        course={{
          ...course,
          skillsProvided: 'Tune combat director pacing, Package readable AI telemetry',
          skillsRequired: 'Behavior tree fundamentals, Debugging AI state',
        }}
        viewerAccess={{ state: 'signed-out' }}
      />,
    );

    expect(screen.getByText('Tune combat director pacing')).toBeInTheDocument();
    expect(screen.getByText('Package readable AI telemetry')).toBeInTheDocument();
    expect(screen.getByText('Behavior tree fundamentals')).toBeInTheDocument();
    expect(screen.getByText('Debugging AI state')).toBeInTheDocument();
  });

  it('uses an edited course description for the hero copy before static showcase text', () => {
    const course = advancedAiCourse;

    render(
      <CourseLandingPage
        course={{
          ...course,
          description: 'Instructor-edited hero copy for the public storefront.',
        }}
        viewerAccess={{ state: 'signed-out' }}
      />,
    );

    expect(screen.getByText('Instructor-edited hero copy for the public storefront.')).toBeInTheDocument();
  });

  it('does not show AI-specific build copy on non-AI courses', () => {
    render(
      <CourseLandingPage
        course={{
          ...advancedAiCourse,
          title: 'Portfolio Presentation',
          slug: 'portfolio-fixture',
          category: 'Portfolio',
          description: 'Turn a project into a clear professional case study.',
        }}
        viewerAccess={{ state: 'signed-out' }}
      />,
    );

    expect(screen.queryByText(/build tactical ai/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Portfolio Presentation/i,
      }),
    ).toBeInTheDocument();
  });

  it('renders editor-provided external thumbnail URLs without Next image optimization', () => {
    const course = advancedAiCourse;

    render(
      <CourseLandingPage
        course={{
          ...course,
          title: 'External Thumbnail Course',
          thumbnail: 'https://example.com/editor-cover.png',
        }}
        viewerAccess={{ state: 'signed-out' }}
      />,
    );

    expect(screen.getByAltText('External Thumbnail Course')).toHaveAttribute('data-unoptimized', 'true');
  });

  it('uses dashboard-edited FAQ metadata before static showcase FAQ', () => {
    const course = advancedAiCourse;

    render(
      <CourseLandingPage
        course={{
          ...course,
          metadata: JSON.stringify({
            landingFaq: [
              {
                question: 'Is the FAQ editable from the dashboard?',
                answer: 'Yes, this public FAQ is metadata-backed.',
              },
            ],
          }),
        }}
        viewerAccess={{ state: 'signed-out' }}
      />,
    );

    expect(screen.getByText('Is the FAQ editable from the dashboard?')).toBeInTheDocument();
    expect(screen.getByText('Yes, this public FAQ is metadata-backed.')).toBeInTheDocument();
  });

  it('uses dashboard-edited project metadata before static showcase projects', () => {
    const course = advancedAiCourse;

    render(
      <CourseLandingPage
        course={{
          ...course,
          metadata: JSON.stringify({
            landingProjects: [
              {
                title: 'Boss behavior sandbox',
                summary: 'Students build a readable boss encounter with inspectable AI states.',
                image: 'https://example.com/boss-sandbox.jpg',
                skills: ['State debugging', 'Combat pacing'],
                deliverable: 'A playable boss encounter with annotated decision logic.',
                moduleLabel: 'Project A',
              },
            ],
          }),
        }}
        viewerAccess={{ state: 'signed-out' }}
      />,
    );

    const projectGallery = screen.getByRole('region', {
      name: /project gallery/i,
    });
    expect(
      within(projectGallery).getByRole('heading', {
        name: /Boss behavior sandbox/i,
      }),
    ).toBeInTheDocument();
    expect(within(projectGallery).getByText('A playable boss encounter with annotated decision logic.')).toBeInTheDocument();
    expect(within(projectGallery).getByText('State debugging')).toBeInTheDocument();
  });

  it('sends enrolled learners to the native learner workspace', () => {
    render(<CourseLandingPage course={advancedAiCourse} viewerAccess={{ state: 'has-access' }} />);

    const continueLinks = screen.getAllByRole('link', {
      name: /continue learning/i,
    });
    expect(continueLinks).not.toHaveLength(0);
    for (const link of continueLinks) {
      expect(link).toHaveAttribute('href', '/learn/courses/advanced-ai-fixture/content');
    }
  });

  it('renders checkout CTA instead of free enrollment when products are linked', () => {
    render(
      <CourseLandingPage
        course={advancedAiCourse}
        viewerAccess={{ state: 'no-access' }}
        products={[
          {
            id: 'product-1',
            name: 'Advanced AI Course Access',
            price: 49,
            currency: 'USD',
          },
        ]}
      />,
    );

    expect(screen.getAllByText('Checkout advanced-ai-fixture with Advanced AI Course Access')).toHaveLength(1);
    expect(screen.queryByText('Enroll in advanced-ai-fixture')).not.toBeInTheDocument();
  });
});
