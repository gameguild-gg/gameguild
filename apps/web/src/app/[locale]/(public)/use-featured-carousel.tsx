'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, type HTMLAttributes } from 'react';

type Slide = { title: string; href: string };
type Labels = { title: string; previous: string; next: string };

const arrow =
  'pointer-events-auto absolute grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-white drop-shadow-[0_1px_3px_black] hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-guild-accent';

export function useFeaturedCarousel(slides: Slide[], labels: Labels, layout: 'contained' | 'full') {
  const [selection, setSelection] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const count = slides.length;
  const index = selection < count ? selection : 0;
  const current = slides[index];
  const move = (by: number) => setSelection((index + by + count) % count);

  const handlers: HTMLAttributes<HTMLElement> = {
    onTouchStart: ({ touches }) => {
      start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
    },
    onTouchCancel: () => {
      start.current = null;
    },
    onTouchEnd: ({ changedTouches }) => {
      const from = start.current;
      start.current = null;
      if (count < 2 || !from || !changedTouches.length) return;
      const dx = changedTouches[0].clientX - from.x,
        dy = changedTouches[0].clientY - from.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) move(dx < 0 ? 1 : -1);
    },
    onKeyDown: (event) => {
      if (count < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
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
    },
  };
  // On stacked layouts keep the arrows on the artwork, clear of text and actions.
  const position =
    layout === 'full'
      ? ' top-[24vw] bg-black/45 md:top-1/2 md:bg-transparent [@media(min-width:32rem)_and_(max-height:30rem)]:top-1/2 [@media(min-width:32rem)_and_(max-height:30rem)]:bg-transparent'
      : ' top-[20vw] bg-black/45 sm:top-1/2 sm:bg-transparent';

  const arrows = count > 1 && (
    <div className="pointer-events-none absolute inset-0 z-10 mx-auto max-w-guild">
      <button type="button" onClick={() => move(-1)} className={arrow + position + ' left-0 sm:left-2'} aria-label={labels.previous}>
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <button type="button" onClick={() => move(1)} className={arrow + position + ' right-0 sm:right-2'} aria-label={labels.next}>
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
  const pagination = current && (
    <>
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
    </>
  );

  return { index, select: setSelection, handlers, arrows, pagination };
}
