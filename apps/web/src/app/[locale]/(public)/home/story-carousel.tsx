'use client';

import type { ReactNode } from 'react';
import { useFeaturedCarousel } from '../use-featured-carousel';

type Props = {
  slides: { title: string; href: string; label: string; summary?: string; byline: ReactNode; image: ReactNode; actions: ReactNode; related: ReactNode }[];
  labels: { title: string; type: string; previous: string; next: string };
};

export function StoryCarousel({ slides, labels }: Props) {
  const { index, handlers, arrows, pagination } = useFeaturedCarousel(slides, labels, 'contained');
  const current = slides[index];
  return (
    <>
      <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10">
        {current && (
          <section
            aria-label={labels.title}
            aria-roledescription={labels.type}
            className="relative isolate min-w-0 touch-pan-y touch-pinch-zoom overflow-hidden bg-[#101014]"
            {...handlers}
          >
            <div className="relative aspect-[2/1] sm:absolute sm:inset-y-0 sm:right-0 sm:w-[88%] sm:aspect-auto 2xl:w-[82%]">
              {current.image}
              <div className="absolute inset-0 bg-linear-to-t from-[#101014] to-transparent to-50% sm:hidden" />
              <div className="absolute inset-0 hidden bg-linear-to-r from-[#101014] via-[#101014]/80 via-30% to-transparent to-90% sm:block lg:to-77%" />
              <div className="absolute inset-0 hidden bg-linear-to-t from-[#101014] to-transparent to-38% sm:block" />
            </div>
            {arrows}
            <div className="relative -mt-3 flex flex-col justify-center px-4 pb-12 sm:mt-0 sm:px-5 sm:min-h-[29rem] sm:w-[70%] sm:py-16 sm:pl-16 lg:min-h-[31rem] lg:w-[58%] lg:pl-20 xl:max-w-[43rem] 2xl:min-h-[clamp(32rem,25vw,38rem)]">
              <div className="grid">
                {slides.map((slide, i) => (
                  <div
                    key={slide.href}
                    inert={index !== i}
                    aria-hidden={index !== i}
                    className={'col-start-1 row-start-1 self-center ' + (index === i ? '' : 'invisible')}
                  >
                    <p className="text-xs font-bold tracking-[.12em] text-guild-accent uppercase">{slide.label}</p>
                    <h2
                      id={index === i ? 'featured-story-title' : undefined}
                      tabIndex={-1}
                      className="mt-2 text-3xl leading-[1.07] font-bold tracking-[-.04em] text-balance focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent sm:mt-4 sm:text-[2.5rem] md:text-5xl lg:text-6xl"
                    >
                      {slide.title}
                    </h2>
                    {slide.byline && <div className="mt-2 text-zinc-300 sm:mt-4">{slide.byline}</div>}
                    {slide.summary && (
                      <p className="mt-3 line-clamp-3 max-w-lg text-[15px] leading-6 text-pretty text-zinc-200 sm:mt-4 sm:text-base sm:leading-relaxed lg:text-lg">
                        {slide.summary}
                      </p>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-1 sm:mt-6">{current.actions}</div>
            </div>
            {pagination}
          </section>
        )}
        {current?.related}
      </div>
    </>
  );
}
