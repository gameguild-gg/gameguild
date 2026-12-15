'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';

type Props = {
  slides: { title: string; href: string; label: string; summary?: string; byline: ReactNode; image: ReactNode; actions: ReactNode; related: ReactNode }[];
  labels: { title: string; type: string; previous: string; next: string };
};

const arrow =
  'absolute top-[20vw] z-10 sm:top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-md bg-black/45 text-white sm:bg-transparent drop-shadow-[0_1px_3px_black] hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-guild-accent';

export function StoryCarousel({ slides, labels }: Props) {
  const [selection, setSelection] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const count = slides.length;
  const index = selection < count ? selection : 0;
  const current = slides[index];
  const move = (by: number) => setSelection((index + by + count) % count);
  return (
    <>
      <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10">
        {current && (
          <section
            aria-label={labels.title}
            aria-roledescription={labels.type}
            className="relative isolate min-w-0 touch-pan-y touch-pinch-zoom overflow-hidden bg-[#101014]"
            onTouchStart={({ touches }) => {
              start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
            }}
            onTouchCancel={() => {
              start.current = null;
            }}
            onTouchEnd={({ changedTouches }) => {
              const from = start.current;
              start.current = null;
              if (!from || !changedTouches.length) return;
              const dx = changedTouches[0].clientX - from.x,
                dy = changedTouches[0].clientY - from.y;
              if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) move(dx < 0 ? 1 : -1);
            }}
            onKeyDown={(event) => {
              if (event.altKey || event.ctrlKey || event.metaKey) return;
              switch (event.key) {
                case 'ArrowLeft':
                  move(-1);
                  break;
                case 'ArrowRight':
                  move(1);
                  break;
                case 'Home':
                  setSelection(0);
                  break;
                case 'End':
                  setSelection(count - 1);
                  break;
                default:
                  return;
              }
              event.preventDefault();
            }}
          >
            <div className="relative aspect-[2/1] sm:absolute sm:inset-y-0 sm:right-0 sm:w-[88%] sm:aspect-auto 2xl:w-[82%]">
              {current.image}
              <div className="absolute inset-0 bg-linear-to-t from-[#101014] to-transparent to-50% sm:hidden" />
              <div className="absolute inset-0 hidden bg-linear-to-r from-[#101014] via-[#101014]/80 via-30% to-transparent to-90% sm:block lg:to-77%" />
              <div className="absolute inset-0 hidden bg-linear-to-t from-[#101014] to-transparent to-38% sm:block" />
            </div>
            {count > 1 && (
              <>
                <button type="button" onClick={() => move(-1)} className={arrow + ' left-0 sm:left-2'} aria-label={labels.previous}>
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => move(1)} className={arrow + ' right-0 sm:right-2'} aria-label={labels.next}>
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </>
            )}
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
            {count > 1 && (
              <div role="group" aria-label={labels.title} className="absolute inset-x-0 bottom-0 flex items-center justify-center sm:bottom-3">
                {slides.map(({ title, href }, i) => (
                  <button
                    key={href}
                    type="button"
                    className="group grid size-11 sm:w-9 cursor-pointer place-items-center rounded-sm focus-visible:outline-2 focus-visible:outline-guild-accent"
                    aria-label={title}
                    title={title}
                    aria-current={index === i ? 'true' : undefined}
                    onClick={() => setSelection(i)}
                  >
                    <span className={index === i ? 'h-1.5 w-6 rounded-full bg-guild-accent' : 'h-1.5 w-6 rounded-full bg-white/45 group-hover:bg-white'} />
                  </button>
                ))}
              </div>
            )}
            <span className="sr-only" aria-live="polite" aria-atomic="true">
              {index + 1} / {count} · {current.title}
            </span>
          </section>
        )}
        {current?.related}
      </div>
    </>
  );
}
