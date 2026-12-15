import { ArrowRight, BookOpen, Check, ChevronDown, FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ProgramContentType, type Program, type ProgramContent } from '@/lib/api/generated';
import type { Product } from '@/lib/courses/actions/enrollment.actions';
import type { CourseViewerAccess } from '@/lib/courses/services/course-viewer-access';
import { getCourseShowcase, getProgramForCourse, listCourseContentPreview, type CourseProjectShowcase } from '@/lib/courses/public-programs';
import { FeaturedCourses } from '../featured-courses';
import { CourseHeader } from './course-header';
import { courseFallback, courseImage } from './course-image';
import { CourseProjectCarousel } from './course-project-carousel';

const heading = 'text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl lg:text-4xl';
const focus = 'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
const disclosure = `${focus} flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold hover:text-guild-accent sm:text-lg [&::-webkit-details-marker]:hidden`;

interface CourseLandingPageProps {
  readonly course: Program;
  readonly viewerAccess: CourseViewerAccess;
  readonly products?: Product[];
  readonly relatedCourses?: Program[];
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

function Outline({ rows }: { rows: ReturnType<typeof outlineFor> }) {
  const t = useTranslations('courseDetails');
  const firstModule = rows.findIndex((row) => row.lessons.length > 0);
  return (
    <section id="curriculum" aria-labelledby="outline-title" tabIndex={-1} className={`${focus} scroll-mt-24 lg:scroll-mt-28`}>
      <h2 className={heading} id="outline-title">
        {t('curriculum')}
      </h2>
      <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
        {rows.map(({ item, lessons }, i) => {
          if (!lessons.length)
            return (
              <div key={item.id ?? i} className="py-2">
                <Lesson item={item} />
              </div>
            );
          const week = item.title?.match(/^Week\s+(\d+)$/i);
          return (
            <details key={item.id ?? i} open={i === firstModule} className="group">
              <summary className={disclosure}>
                <span className="flex-1">{week ? t('week', { number: week[1] }) : item.title}</span>
                <span className="text-sm font-normal text-zinc-400">{t('lessons', { count: lessons.length })}</span>
                <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-guild-accent group-open:rotate-180" />
              </summary>
              {item.description && <p className="text-sm leading-relaxed text-zinc-300">{item.description}</p>}
              <ul className="pb-3 sm:pl-4">
                {lessons.map((child, n) => (
                  <li key={child.id ?? n}>
                    <Lesson item={child} />
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>
    </section>
  );
}

export function CourseLandingPage({ course, viewerAccess, products = [], relatedCourses = [] }: CourseLandingPageProps) {
  const t = useTranslations('courseDetails');
  const catalog = useTranslations('courseCatalog');
  const slug = course.slug?.trim();
  const program = getProgramForCourse(slug);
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
  const faq = metadataFaq.length ? metadataFaq : curated ? [{ question: t(`${curated}.question`), answer: t(`${curated}.answer`) }] : (showcase?.faq ?? []);
  const hasOverview = Boolean(outcomes.length || requirements.length || program);

  return (
    <div className="dark bg-guild-canvas text-white [color-scheme:dark] [overflow-wrap:anywhere]">
      <CourseHeader course={course} viewerAccess={viewerAccess} products={products} hasCurriculum={rows.length > 0} />
      <FeaturedCourses courses={relatedCourses} current={slug} />
      <div className="mx-auto max-w-guild px-5 pb-14 sm:px-6 sm:pb-20 lg:px-8">
        <div
          className={`mt-9 grid items-start gap-10 sm:mt-12 lg:mt-16 lg:gap-16 xl:gap-24 ${rows.length && hasOverview ? 'md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]' : ''}`}
        >
          {rows.length > 0 && <Outline rows={rows} />}
          {hasOverview && (
            <div className="grid max-w-prose gap-8 sm:gap-10">
              {outcomes.length > 0 && (
                <section>
                  <h2 className={heading}>{t('outcomes')}</h2>
                  <ul className="mt-5 space-y-4">
                    {outcomes.map((outcome) => (
                      <li key={outcome} className="flex items-start gap-3 leading-relaxed text-zinc-200 lg:text-lg">
                        <Check className="mt-1 size-5 shrink-0 text-guild-accent" aria-hidden="true" />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {requirements.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{t('prerequisites')}</h2>
                  <ul className="mt-3 space-y-2 leading-relaxed text-zinc-300">
                    {requirements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}
              {program && (
                <Link
                  href={`/programs/${program.slug}`}
                  className={`${focus} inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-guild-accent hover:underline`}
                >
                  {catalog('program')} · {program.title}
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              )}
            </div>
          )}
        </div>
        {projects.length > 0 && <CourseProjectCarousel projects={projects} />}
        {!rows.length && !!showcase?.journey?.length && (
          <section aria-labelledby="journey" className="mt-12">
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
        {faq.length > 0 && (
          <section className="mt-12 max-w-4xl sm:mt-16">
            <h2 className={heading}>{t('faq')}</h2>
            <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {faq.map((item) => (
                <details key={item.question} className="group">
                  <summary className={disclosure}>
                    {item.question}
                    <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-guild-accent group-open:rotate-180" />
                  </summary>
                  <p className="max-w-prose pb-5 leading-relaxed text-zinc-300">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
