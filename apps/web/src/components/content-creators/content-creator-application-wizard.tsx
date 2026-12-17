'use client';

import { Button } from '@game-guild/ui/components/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Input } from '@game-guild/ui/components/input';
import { Label } from '@game-guild/ui/components/label';
import { Textarea } from '@game-guild/ui/components/textarea';
import { cn } from '@game-guild/ui/lib/utils';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import React, { type FormEvent, useState, useTransition } from 'react';
import { submitContentCreatorApplicationAction } from '@/lib/content-creators/actions';
import { trackVerifiedConversion } from '@/lib/analytics/track-conversion';
import { validateContentCreatorApplicationStep, type ContentCreatorApplicationInput } from '@/lib/content-creators/validation';

const focusAreas = {
  design: 'Game design',
  programming: 'Game programming',
  art: 'Game art and animation',
  audio: 'Audio and music',
  production: 'Production and business',
  community: 'Community and marketing',
} as const;
const contentFormats = { written: 'Written courses', video: 'Video lessons', live: 'Live workshops', feedback: 'Assignments and critiques' } as const;

const initialInput: ContentCreatorApplicationInput = {
  name: '',
  email: '',
  focusArea: '',
  portfolioUrl: '',
  motivation: '',
  creatorHandle: '',
  bio: '',
  links: '',
  preferredFormats: [],
  courseTitle: '',
  courseAudience: '',
  courseOutline: '',
};

const steps = ['application', 'profile', 'course'] as const;

/**
 * Multi-step "be a content creator" application wizard (issue #105): application,
 * creator profile, and first course setup, submitted as one course proposal.
 */
export function ContentCreatorApplicationWizard(): React.JSX.Element {
  const t = useTranslations('creatorApplication');
  const locale = useLocale();
  const pathname = usePathname();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [input, setInput] = useState<ContentCreatorApplicationInput>(initialInput);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateField<K extends keyof ContentCreatorApplicationInput>(field: K, value: ContentCreatorApplicationInput[K]) {
    setInput((current) => ({ ...current, [field]: value }));
  }

  function toggleFormat(format: string) {
    setInput((current) => ({
      ...current,
      preferredFormats: current.preferredFormats.includes(format)
        ? current.preferredFormats.filter((candidate) => candidate !== format)
        : [...current.preferredFormats, format],
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateContentCreatorApplicationStep(step, input, (field) => t('errors.' + field));
    if (error) {
      setFeedback({ type: 'error', message: error });
      return;
    }
    setFeedback(null);

    if (step !== 3) {
      setStep(step === 1 ? 2 : 3);
      return;
    }

    startTransition(async () => {
      const result = await submitContentCreatorApplicationAction({ ...input, pagePath: pathname, locale });

      if (!result.success) {
        setFeedback({ type: 'error', message: locale === 'pt-BR' ? t('failure') : result.error });
        return;
      }

      // Verified application_submitted conversion (#1222): only when the
      // backend returned the authoritative proposal id. Consent gating
      // and dedupe happen inside the tracker, which never throws.
      if (result.applicationId) {
        trackVerifiedConversion({
          milestone: 'application_submitted',
          status: 'completed',
          authoritativeId: result.applicationId,
        });
      }

      setFeedback({ type: 'success', message: t('success') });
      setInput(initialInput);
      setStep(1);
    });
  }

  const activeStep = steps[step - 1];
  const titleRef = React.useRef<HTMLHeadingElement>(null);
  const previousStep = React.useRef(step);
  React.useEffect(() => {
    if (previousStep.current !== step) titleRef.current?.focus();
    previousStep.current = step;
  }, [step]);

  return (
    <Card
      className="w-full min-w-0 border-white/10 bg-guild-panel text-white shadow-none [&_input:not([type=checkbox])]:h-11 [&_input]:text-base [&_textarea]:text-base [&_label]:leading-snug [&_input]:focus-visible:ring-guild-accent/50 [&_textarea]:focus-visible:ring-guild-accent/50"
      data-testid="content-creator-application"
    >
      <CardHeader className="px-4 sm:px-6">
        {feedback?.type === 'success' && (
          <p role="status" className="mb-4 rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
            {feedback.message}
          </p>
        )}
        <div className="mb-3 flex items-center gap-2" aria-hidden="true">
          {steps.map((candidate, index) => (
            <div key={candidate} className={cn('h-1.5 flex-1 rounded-full', index < step ? 'bg-guild-accent' : 'bg-white/15')} />
          ))}
        </div>
        <h2 ref={titleRef} tabIndex={-1} className="scroll-mt-24 text-xl font-bold tracking-tight text-balance focus-visible:outline-guild-accent sm:text-2xl">
          {t('step', { step, title: t('steps.' + activeStep) })}
        </h2>
        <CardDescription className="leading-relaxed text-zinc-300">{t('descriptions.' + activeStep)}</CardDescription>
      </CardHeader>

      <CardContent className="px-4 sm:px-6">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {step === 1 ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="creator-name">{t('name')}</Label>
                  <Input
                    id="creator-name"
                    value={input.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Ada Lovelace"
                    autoComplete="name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="creator-email">{t('email')}</Label>
                  <Input
                    id="creator-email"
                    type="email"
                    value={input.email}
                    onChange={(event) => updateField('email', event.target.value)}
                    placeholder={t('emailExample')}
                    autoComplete="email"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="creator-focus">{t('focusArea')}</Label>
                  <select
                    id="creator-focus"
                    value={input.focusArea}
                    onChange={(event) => updateField('focusArea', event.target.value)}
                    className="h-11 w-full min-w-0 rounded-md border border-white/15 bg-guild-panel px-3 text-base focus-visible:outline-guild-accent"
                  >
                    <option value="">{t('choose')}</option>
                    {Object.entries(focusAreas).map(([key, area]) => (
                      <option key={area} value={area}>
                        {t('areas.' + key)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="creator-portfolio">{t('portfolio')}</Label>
                  <Input
                    id="creator-portfolio"
                    value={input.portfolioUrl ?? ''}
                    onChange={(event) => updateField('portfolioUrl', event.target.value)}
                    placeholder="https://"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="creator-motivation">{t('motivation')}</Label>
                <Textarea
                  id="creator-motivation"
                  value={input.motivation}
                  onChange={(event) => updateField('motivation', event.target.value)}
                  placeholder={t('motivationHint')}
                  rows={5}
                />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="creator-handle">{t('handle')}</Label>
                  <Input
                    id="creator-handle"
                    value={input.creatorHandle}
                    onChange={(event) => updateField('creatorHandle', event.target.value)}
                    placeholder="shaderwizard"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="creator-links">{t('links')}</Label>
                  <Input id="creator-links" value={input.links ?? ''} onChange={(event) => updateField('links', event.target.value)} placeholder="https://" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="creator-bio">{t('bio')}</Label>
                <Textarea id="creator-bio" value={input.bio} onChange={(event) => updateField('bio', event.target.value)} placeholder={t('bioHint')} rows={5} />
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">{t('formatsLabel')}</legend>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(contentFormats).map(([key, format]) => (
                    <label
                      key={format}
                      className={cn(
                        'inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-3 py-1.5 text-sm transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-guild-accent',
                        input.preferredFormats.includes(format)
                          ? 'border-guild-accent bg-guild-accent/10 text-guild-accent'
                          : 'border-white/20 text-zinc-200 hover:bg-white/10',
                      )}
                    >
                      <input type="checkbox" className="sr-only" checked={input.preferredFormats.includes(format)} onChange={() => toggleFormat(format)} />
                      {t('formats.' + key)}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="creator-course-title">{t('courseTitle')}</Label>
                <Input
                  id="creator-course-title"
                  value={input.courseTitle}
                  onChange={(event) => updateField('courseTitle', event.target.value)}
                  placeholder={t('titleExample')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="creator-course-audience">{t('audience')}</Label>
                <Input
                  id="creator-course-audience"
                  value={input.courseAudience}
                  onChange={(event) => updateField('courseAudience', event.target.value)}
                  placeholder={t('audienceExample')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="creator-course-outline">{t('outline')}</Label>
                <Textarea
                  id="creator-course-outline"
                  value={input.courseOutline}
                  onChange={(event) => updateField('courseOutline', event.target.value)}
                  placeholder={t('outlineExample')}
                  rows={6}
                />
              </div>
            </div>
          ) : null}

          {feedback?.type === 'error' && (
            <p role="alert" className="rounded-md bg-red-400/10 px-3 py-2 text-sm text-red-200">
              {feedback.message}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => {
                setFeedback(null);
                setStep(step === 3 ? 2 : 1);
              }}
              disabled={step === 1 || isPending}
            >
              {t('back')}
            </Button>
            <Button type="submit" className="min-h-11 rounded-xl bg-guild-accent px-4 font-bold text-zinc-950 hover:bg-guild-hover" disabled={isPending}>
              {step < 3 ? t('next') : isPending ? t('sending') : t('submit')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
