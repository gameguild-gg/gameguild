'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import type { CourseProjectShowcase } from '@/lib/courses/public-programs';
import { shouldUseUnoptimizedCourseImage } from './course-image';

const control =
  'grid size-11 shrink-0 place-items-center rounded-full border border-white/15 hover:border-guild-accent hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-guild-accent';

export function CourseProjectCarousel({ projects }: { projects: CourseProjectShowcase[] }) {
  const t = useTranslations('courseDetails');
  const [selected, setSelected] = useState(0);
  const count = projects.length;
  const current = selected < count ? selected : 0;
  if (!count) return null;
  return (
    <section
      id="projects"
      tabIndex={-1}
      aria-labelledby="project-gallery"
      className="mx-auto max-w-guild px-5 py-10 focus-visible:outline-guild-accent sm:px-6 sm:py-14 lg:px-8 lg:py-20"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="project-gallery" className="text-2xl font-bold tracking-tight sm:text-4xl">
          {t('projectGallery')}
        </h2>
        {count > 1 && (
          <div className="flex gap-2">
            <button type="button" className={control} onClick={() => setSelected((current + count - 1) % count)} aria-label={t('previous')}>
              <ArrowLeft aria-hidden="true" className="size-4" />
            </button>
            <button type="button" className={control} onClick={() => setSelected((current + 1) % count)} aria-label={t('next')}>
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        )}
      </div>
      <div className="mt-5 overflow-hidden rounded-2xl bg-guild-panel" aria-live="polite">
        {projects.map((project, index) => (
          <article key={project.title} hidden={index !== current}>
            <div className="grid items-center md:grid-cols-2">
              <div className="relative aspect-video md:aspect-auto md:h-full md:min-h-64">
                <Image
                  src={project.image}
                  unoptimized={shouldUseUnoptimizedCourseImage(project.image)}
                  alt=""
                  fill
                  sizes="(min-width:768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5 sm:p-9">
                <p className="text-sm font-semibold text-guild-accent">{project.moduleLabel || t('project', { number: index + 1 })}</p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{project.title}</h3>
                <p className="mt-3 leading-relaxed text-zinc-300">{project.summary}</p>
                <p className="mt-5 font-semibold">{t('deliverable')}</p>
                <p className="mt-1 leading-relaxed text-zinc-300">{project.deliverable}</p>
                {!!project.skills.length && (
                  <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-300">
                    {project.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {count > 1 && (
        <div className="mt-3 flex flex-wrap gap-x-6">
          {projects.map((project, index) => (
            <button
              key={project.title}
              type="button"
              aria-current={current === index ? 'true' : undefined}
              onClick={() => setSelected(index)}
              className="min-h-11 text-left text-sm font-medium text-zinc-300 hover:underline focus-visible:outline-guild-accent aria-current:text-guild-accent"
            >
              {project.title}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
