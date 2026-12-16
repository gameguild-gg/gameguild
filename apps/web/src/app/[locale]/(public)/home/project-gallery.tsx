'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

type Props = { children: ReactNode; label: string; previous: string; next: string };

// Snap to a card, keeping the native scrolling and keyboard behavior of links.
export function ProjectGallery({ children, label, previous, next }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const [page, setPage] = useState(0);
  const [last, setLast] = useState(0);
  useEffect(() => {
    const el = list.current;
    if (!el || !el.firstElementChild) return;
    const update = () => {
      const step = el.firstElementChild!.getBoundingClientRect().width;
      if (!step) return;
      const end = Math.max(0, Math.round((el.scrollWidth - el.clientWidth) / step));
      setPage(Math.min(end, Math.max(0, Math.round(el.scrollLeft / step))));
      setLast(end);
    };
    update();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : undefined;
    observer?.observe(el);
    observer?.observe(el.firstElementChild);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      observer?.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [children]);
  function go(index: number) {
    if (index < 0 || index > last) return;
    const el = list.current;
    if (el && el.firstElementChild) el.scrollTo({ left: index * el.firstElementChild.getBoundingClientRect().width });
  }
  const control =
    'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-sm font-semibold text-zinc-300 hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-guild-accent aria-disabled:cursor-default aria-disabled:opacity-40';
  const first = Math.max(0, Math.min(page - 2, last - 4));
  return (
    <>
      <ul aria-label={label} ref={list} className="-mx-2 flex snap-x snap-mandatory list-none overflow-x-auto motion-safe:scroll-smooth [scrollbar-width:none]">
        {children}
      </ul>
      {last > 0 && (
        <nav aria-label={label} className="mt-5 flex items-center justify-center">
          <button className={control} type="button" aria-label={previous} aria-disabled={page === 0} onClick={() => go(page - 1)}>
            <ChevronLeft className="size-5" />
          </button>
          {Array.from({ length: Math.min(5, last + 1) }, (_, n) => n + first).map((i) => (
            <button key={i} type="button" className={control + ' max-[22.5rem]:w-9'} aria-current={i === page ? 'page' : undefined} onClick={() => go(i)}>
              <span className={page === i ? 'grid size-8 place-items-center rounded-full bg-guild-accent text-zinc-950' : ''}>{i + 1}</span>
            </button>
          ))}
          <button className={control} type="button" aria-label={next} aria-disabled={page === last} onClick={() => go(page + 1)}>
            <ChevronRight className="size-5" />
          </button>
        </nav>
      )}
    </>
  );
}
