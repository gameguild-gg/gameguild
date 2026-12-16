import { Suspense, use } from 'react';
import { BookOpen, FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { isPreviewSlug } from '../course-picks';
import { ProgramContentType, type Program, type ProgramContent } from '@/lib/api/generated';
import type { Product } from '@/lib/courses/actions/enrollment.actions';
import type { CourseViewerAccess } from '@/lib/courses/services/course-viewer-access';
import { getCourseShowcase, getProgramForCourse, listCourseContentPreview, type CourseProjectShowcase } from '@/lib/courses/public-programs';
import { FeaturedCourses } from '../featured-courses';
import { CourseHeader, CourseFacts, CourseClosing, CourseShortcut } from './course-header';
import { courseFallback, courseImage } from './course-image';
import { CourseProjectCarousel } from './course-project-carousel';
import { CourseOverview, CourseProjects, CourseFaq, Curriculum, CourseModule } from './course-sections';
import { CourseSectionNav, type CourseSection } from './course-section-nav';
import { CoursePractice, LearningPathLink, detailHeading as heading } from './course-practice';

interface CourseLandingPageProps {
  readonly course: Program;
  readonly viewerAccess: CourseViewerAccess | Promise<CourseViewerAccess>;
  readonly products?: Product[] | Promise<Product[] | null>;
  readonly selectedOffer?: string;
  readonly relatedCourses?: Program[] | Promise<Program[]>;
}

function RelatedCourses({ courses, current }: { courses: Program[] | Promise<Program[]>; current?: string }) {
  return <FeaturedCourses courses={Array.isArray(courses) ? courses : use(courses)} current={current} />;
}

function getString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function normalizeList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(/[,;\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function getMetadataFaq(course: Program): Array<{ question: string; answer: string }> {
  const rawMetadata = getString(course.metadata);
  if (!rawMetadata) return [];

  try {
    const parsed = JSON.parse(rawMetadata) as unknown;
    const landingFaq = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as { landingFaq?: unknown }).landingFaq : null;

    if (!Array.isArray(landingFaq)) return [];

    return landingFaq
      .map((item) => {
        const question = item && typeof item === 'object' ? getString((item as { question?: unknown }).question) : null;
        const answer = item && typeof item === 'object' ? getString((item as { answer?: unknown }).answer) : null;
        return question && answer ? { question, answer } : null;
      })
      .filter((item): item is { question: string; answer: string } => Boolean(item));
  } catch {
    return [];
  }
}

function getMetadataProjects(course: Program, fallbackImage: string): CourseProjectShowcase[] {
  const rawMetadata = getString(course.metadata);
  if (!rawMetadata) return [];

  try {
    const parsed = JSON.parse(rawMetadata) as unknown;
    const landingProjects = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as { landingProjects?: unknown }).landingProjects : null;

    if (!Array.isArray(landingProjects)) return [];

    return landingProjects
      .map((item): CourseProjectShowcase | null => {
        const title = item && typeof item === 'object' ? getString((item as { title?: unknown }).title) : null;
        const summary = item && typeof item === 'object' ? getString((item as { summary?: unknown }).summary) : null;
        const deliverable = item && typeof item === 'object' ? getString((item as { deliverable?: unknown }).deliverable) : null;

        if (!title || !summary || !deliverable) return null;

        return {
          title,
          summary,
          image: courseImage((item as { image?: unknown }).image) ?? fallbackImage,
          skills: normalizeList((item as { skills?: unknown }).skills),
          deliverable,
          moduleLabel: getString((item as { moduleLabel?: unknown }).moduleLabel) ?? '',
        };
      })
      .filter((item): item is CourseProjectShowcase => Boolean(item))
      .slice(0, 6);
  } catch {
    return [];
  }
}

function Lesson({ item }: { item: ProgramContent }) {
  const t = useTranslations('courseDetails');
  const Icon = item.type === ProgramContentType.Assignment ? FileText : BookOpen;
  return (
    <div className="flex items-start gap-3 py-3 text-sm sm:text-base">
      <Icon aria-hidden="true" className="mt-1 size-4 shrink-0 text-zinc-400" />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-zinc-100">{item.title?.trim() || t('lesson')}</p>
        {item.description && item.description !== item.title && <p className="mt-1 text-sm leading-relaxed text-zinc-400">{item.description}</p>}
      </div>
      {item.estimatedMinutes != null && item.estimatedMinutes > 0 && (
        <span className="shrink-0 pt-0.5 text-sm text-zinc-400 tabular-nums">{t('minutes', { count: item.estimatedMinutes })}</span>
      )}
    </div>
  );
}

// The public API can include each lesson both at the root and inside its module.
function outlineFor(contents: ProgramContent[]) {
  return listCourseContentPreview(contents, contents.length)
    .map((item) => {
      const nested = item.children?.length ? item.children : contents.filter((child) => item.id != null && child.parentId === item.id);
      return { item, lessons: [...nested].sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0)) };
    })
    .filter(({ item, lessons }) => !item.isModule || lessons.length || item.description);
}

// Give the two curated syllabi localized week headings without changing authored lesson names.
const topics = new Map([
  ['Course Syllabus', 'syllabus'],
  ['Expectations Report', 'goals'],
  ['Game Developer Interviews Report', 'interviews'],
  ['Game Tools Report', 'tools'],
  ['Flocking Behavior', 'flocking'],
  ['State Machines', 'states'],
  ['Maze Generation', 'maze'],
  ['Pathfinding Algorithms', 'paths'],
  ['Catch the Cat Game', 'cat'],
  ['Spatial Quantization', 'space'],
  ['Path Smoothing', 'smooth'],
  ['Random Number Generation', 'random'],
  ['Final Project', 'final'],
]);

const topicArt: Record<string, string> = {
  syllabus: 'community-studio',
  goals: 'project-reviewer',
  interviews: 'community-events',
  tools: 'guide-sound',
  flocking: 'guide-jump',
  states: 'project-chess',
  maze: 'pathfinding',
  paths: 'guide-landmarks',
  cat: 'project-cat',
  space: 'project-engine',
  smooth: 'playtest-mentor',
  random: 'platform-jump',
  final: 'guide-launch',
};

const introArt = [
  'community-studio',
  'guide-sound',
  'community-events',
  'project-reviewer',
  'playtest-mentor',
  'launch-checklists',
  'platform-jump',
  'project-engine',
  'guide-jump',
  'project-reviewer',
];

function Outline({ rows, curated, lessonCount }: { lessonCount: number; rows: ReturnType<typeof outlineFor>; curated: 'intro2gpro' | 'ai4games' | null }) {
  const t = useTranslations('courseDetails');
  const firstModule = rows.findIndex((row) => row.lessons.length > 0);
  const modules = rows.filter((row) => row.lessons.length > 0);
  const count = modules.length ? [t('sections.moduleCount', { count: modules.length }), t('lessons', { count: lessonCount })].join('  ·  ') : undefined;
  return (
    <Curriculum count={count} expandable={modules.length > 1} slug={curated}>
      {rows.map(({ item, lessons }, i) => {
        if (!lessons.length)
          return (
            <div key={item.id ?? i} className="border-b border-white/10 px-4 last:border-b-0 sm:px-5">
              <Lesson item={item} />
            </div>
          );
        const week = item.title?.match(/^Week\s+(\d+)$/i);
        const firstTitle = lessons[0].title?.trim() ?? '';
        const subject = firstTitle.replace(/^Week\s+\d+\s*[:–-]\s*/i, '');
        const key = curated && week && topics.get(subject.replace(/\s+20\d\d$/, ''));
        const topic = key ? t('weekTopics.' + key) : week && subject !== firstTitle ? subject : null;
        return (
          <CourseModule
            key={item.id ?? i}
            open={i === firstModule}
            title={topic || (week ? t('week', { number: week[1] }) : item.title || t('lesson'))}
            label={topic && week ? t('week', { number: week[1] }) : null}
            image={key ? topicArt[key] : curated && week ? introArt[Number(week[1]) - 1] : undefined}
            meta={t('lessons', { count: lessons.length })}
          >
            {item.description && <p className="pt-3 text-sm leading-relaxed text-zinc-300">{item.description}</p>}
            <ul className="divide-y divide-white/10 pb-1 sm:ml-[8.25rem] lg:ml-[9.25rem]">
              {lessons.map((child, n) => (
                <li key={child.id ?? n}>
                  <Lesson item={child} />
                </li>
              ))}
            </ul>
          </CourseModule>
        );
      })}
    </Curriculum>
  );
}

export function CourseLandingPage({ course, viewerAccess, products = [], selectedOffer, relatedCourses = [] }: CourseLandingPageProps) {
  const t = useTranslations('courseDetails');

  const slug = course.slug?.trim();
  const catalog = useTranslations('courseCatalog');
  const showcase = getCourseShowcase(slug);
  const curated = slug === 'intro2gpro' || slug === 'ai4games' ? slug : null;
  const publishedSkills = normalizeList(course.skillsProvided);
  const requiredSkills = normalizeList(course.skillsRequired);
  const outcomes = publishedSkills.length ? publishedSkills : curated ? t(`${curated}.outcomes`).split('\n') : (showcase?.outcomes ?? []);
  const requirements = requiredSkills.length ? requiredSkills : curated ? t(`${curated}.prerequisites`).split('\n') : (showcase?.prerequisites ?? []);
  const rows = outlineFor(course.programContents ?? []);
  const metadataProjects = getMetadataProjects(course, courseImage(course.thumbnail) ?? courseFallback(slug));
  const projects = metadataProjects.length ? metadataProjects : (showcase?.projects ?? []);
  const metadataFaq = getMetadataFaq(course);
  const faq = metadataFaq.length
    ? metadataFaq
    : curated
      ? [
          { question: t(`${curated}.question`), answer: t(`${curated}.answer`) },
          { question: t('prereqQuestion'), answer: t(curated + '.prereqAnswer') },
          { question: t('onlineQuestion'), answer: t('onlineAnswer') },
          { question: t('languageQuestion'), answer: t('languageAnswer') },
          { question: t('softwareQuestion'), answer: t(curated + '.setup') },
          { question: t('sampleQuestion'), answer: t('sampleAnswer') },
          ...(course.estimatedHours && course.estimatedHours > 0
            ? [{ question: t('timeQuestion'), answer: t('timeAnswer', { hours: catalog('hours', { count: course.estimatedHours }) }) }]
            : []),
          { question: t('accessQuestion'), answer: t('accessAnswer') },
        ]
      : (showcase?.faq ?? []);
  const hasOverview = Boolean(outcomes.length || requirements.length);
  const hasJourney = !rows.length && !!showcase?.journey?.length;
  const sections: CourseSection[] = [];
  if (hasOverview) sections.push('overview');
  if (projects.length || isPreviewSlug(slug)) sections.push('projects');
  if (isPreviewSlug(slug)) sections.push('exercise');
  if (rows.length || hasJourney) sections.push('curriculum');
  if (slug) sections.push('enrollment');
  if (getProgramForCourse(slug)) sections.push('path');
  if (faq.length) sections.push('faq');
  const lessonCount = rows.reduce((total, row) => total + (row.lessons.length || (row.item.isModule ? 0 : 1)), 0);

  return (
    <div className="dark bg-guild-canvas text-white [color-scheme:dark] [overflow-wrap:anywhere]">
      <CourseHeader course={course} viewerAccess={viewerAccess} products={products} lessonCount={lessonCount} selectedOffer={selectedOffer} />
      <CourseSectionNav
        title={course.title?.trim() || catalog('untitled')}
        sections={sections}
        floating={
          slug && (
            <Suspense fallback={null}>
              <CourseShortcut course={course} viewerAccess={viewerAccess} />
            </Suspense>
          )
        }
      />
      {hasOverview && <CourseOverview outcomes={outcomes} requirements={requirements} facts={curated && <CourseFacts course={course} products={products} />} />}
      {projects.length ? <CourseProjectCarousel projects={projects} /> : isPreviewSlug(slug) && <CourseProjects slug={slug} />}
      {isPreviewSlug(slug) && <CoursePractice slug={slug} />}
      {!!rows.length && <Outline rows={rows} curated={curated} lessonCount={lessonCount} />}
      {hasJourney && showcase?.journey && (
        <section id="curriculum" tabIndex={-1} aria-labelledby="journey" className="mx-auto max-w-guild px-5 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
          <h2 id="journey" className={heading}>
            {t('journey')}
          </h2>
          <ol className="mt-4 divide-y divide-white/10">
            {showcase.journey.map((step) => (
              <li key={step.label} className="py-5">
                <h3 className="text-xl font-semibold">
                  {step.label} · {step.title}
                </h3>
                <p className="mt-2 text-zinc-300">{step.body}</p>
                <p className="mt-2 text-zinc-300">
                  <strong className="text-white">{t('checkpoint')}</strong> · {step.checkpoint}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
      <Suspense fallback={null}>
        <RelatedCourses courses={relatedCourses} current={slug} />
      </Suspense>
      {slug && <CourseClosing selectedOffer={selectedOffer} course={course} viewerAccess={viewerAccess} products={products} lessonCount={lessonCount} />}
      <LearningPathLink slug={slug} />
      {!!faq.length && <CourseFaq items={faq} />}
    </div>
  );
}
