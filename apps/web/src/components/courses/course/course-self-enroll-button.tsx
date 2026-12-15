'use client';

import { Button } from '@game-guild/ui/components/button';
import { cn } from '@/lib/utils';
import { enrollInFreeCourse } from '@/lib/courses/actions/enrollment.actions';
import { trackVerifiedConversion } from '@/lib/analytics/track-conversion';
import { getLearnerCourseContentHref } from '@/lib/learner/paths';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface CourseSelfEnrollButtonProps {
  readonly courseSlug: string;
  readonly className?: string;
  readonly buttonClassName?: string;
}

export function CourseSelfEnrollButton({ courseSlug, className, buttonClassName }: CourseSelfEnrollButtonProps) {
  const t = useTranslations('courseEnrollment');
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleEnroll = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await enrollInFreeCourse(courseSlug);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setSuccess(result.message);
      // Verified conversion (#1222): only when the backend returned the
      // authoritative enrollment id. Consent-gated inside the tracker.
      if (result.enrollmentId) {
        trackVerifiedConversion({
          milestone: 'course_enrollment',
          status: 'completed',
          authoritativeId: result.enrollmentId,
        });
      }
      router.push(result.learningUrl ?? getLearnerCourseContentHref(courseSlug));
    } catch (error) {
      setError(error instanceof Error ? error.message : t('fallback'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      <Button onClick={() => void handleEnroll()} disabled={isSubmitting} className={cn('bg-guild-accent text-zinc-950 hover:bg-guild-hover', buttonClassName)}>
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t('enrolling')}
          </>
        ) : (
          t('enroll')
        )}
      </Button>

      {success ? <p className="text-xs text-emerald-300">{success}</p> : null}
      {error ? (
        <p role="alert" className="text-sm text-amber-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
