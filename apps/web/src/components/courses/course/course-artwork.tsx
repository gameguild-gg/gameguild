'use client';

import Image from 'next/image';
import { useState } from 'react';
import { courseFallback, courseImage, shouldUseUnoptimizedCourseImage } from './course-image';

export function CourseArtwork({
  slug,
  thumbnail,
  title = '',
  hero = false,
  wide = false,
  card = false,
  sizes,
}: {
  slug?: string | null;
  thumbnail: unknown;
  title?: string;
  hero?: boolean;
  wide?: boolean;
  card?: boolean;
  sizes?: string;
}) {
  const [failed, setFailed] = useState<string>();
  const custom = courseImage(thumbnail);
  const src = (custom !== failed && custom) || courseFallback(slug);
  return (
    <Image
      src={src}
      alt={title}
      fill
      loading={card ? 'lazy' : 'eager'}
      fetchPriority={hero ? 'high' : 'auto'}
      unoptimized={shouldUseUnoptimizedCourseImage(src)}
      sizes={
        sizes ??
        (hero
          ? '(min-width: 2048px) 2048px, 100vw'
          : card
            ? '(min-width:1728px) 820px, (min-width:640px) 50vw, 100vw'
            : wide
              ? '(min-width:1728px) 400px, (min-width:768px) 25vw, 50vw'
              : '(min-width: 640px) 160px, 28vw')
      }
      className="object-cover object-[60%_40%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
      onError={src === custom ? () => setFailed(src) : undefined}
    />
  );
}
