'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

export function CoursePricingRetry({ buttonClassName, focusTargetId }: { buttonClassName: string; focusTargetId: string }) {
  const router = useRouter();
  const t = useTranslations('courseDetails');
  const [pending, startTransition] = useTransition();

  return (
    <div className="grid gap-2">
      <p role="status" className="text-zinc-200">
        {t(pending ? 'review.checking' : 'pricingUnavailable')}
      </p>
      <button
        type="button"
        aria-disabled={pending}
        onClick={() => {
          if (pending) return;
          // The button disappears when the offers return.
          document.getElementById(focusTargetId)?.focus();
          startTransition(() => router.refresh());
        }}
        className={buttonClassName + ' aria-disabled:opacity-60'}
      >
        {t('review.retry')}
      </button>
    </div>
  );
}
