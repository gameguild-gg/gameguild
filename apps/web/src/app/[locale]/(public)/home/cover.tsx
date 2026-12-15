'use client';

import Image from 'next/image';
import { useState } from 'react';

export function Cover({ src, fallback, featured = false, sizes }: { src?: string; fallback?: string; featured?: boolean; sizes?: string }) {
  const [failed, setFailed] = useState<string>();
  const image = src && src !== failed ? src : fallback;
  if (!image) return null;

  return (
    <Image
      src={image}
      alt=""
      fill
      sizes={sizes ?? (featured ? '(min-width: 768px) 78vw, 100vw' : '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw')}
      className={
        featured
          ? 'object-cover object-[58%_48%]'
          : 'object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]'
      }
      loading={featured ? 'eager' : 'lazy'}
      fetchPriority={featured ? 'high' : 'auto'}
      onError={src && image === src ? () => setFailed(src) : undefined}
    />
  );
}
