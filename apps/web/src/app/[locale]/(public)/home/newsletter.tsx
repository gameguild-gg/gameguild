'use client';

import { Field, FieldGroup, FieldLabel } from '@game-guild/ui/components/field';
import { Input } from '@game-guild/ui/components/input';
import { ArrowRight, Check } from 'lucide-react';
import { useState, useTransition, type FormEvent } from 'react';
import { TurnstileWidget } from '@/components/antibot/turnstile-widget';
import { subscribeNewsletterAction } from '@/lib/contact/actions';

type Labels = Record<'email' | 'subscribe' | 'pending' | 'invalid' | 'error' | 'success', string>;

export function NewsletterForm({ locale, labels }: { locale: string; labels: Labels }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<'invalid' | 'error' | 'success'>();
  const [token, setToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [active, setActive] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const email = new FormData(event.currentTarget).get('email');
    if (typeof email !== 'string') return;
    setResult(undefined);
    start(async () => {
      try {
        setResult(await subscribeNewsletterAction({ email, locale, turnstileToken: token }));
      } catch {
        setResult('error');
      } finally {
        // A retry requires a fresh challenge token.
        setToken(null);
        setAttempt((n) => n + 1);
      }
    });
  }

  return (
    <form className="min-w-0" aria-labelledby="newsletter-heading" onSubmit={submit} aria-busy={pending}>
      {result !== 'success' && (
        <FieldGroup className="gap-2">
          <Field data-invalid={result === 'invalid'} className="gap-2">
            <FieldLabel htmlFor="newsletter-email" className="sr-only">
              {labels.email}
            </FieldLabel>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="newsletter-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={200}
                placeholder={labels.email}
                readOnly={pending}
                onFocus={() => setActive(true)}
                onChange={() => setResult(undefined)}
                aria-invalid={result === 'invalid'}
                aria-describedby={result ? 'newsletter-error' : undefined}
                className="h-12 min-w-0 flex-1 rounded-xl border-white/20 bg-guild-canvas px-4 py-0 text-base md:text-base placeholder:text-zinc-400 focus-visible:border-guild-accent focus-visible:ring-guild-accent/30 max-sm:flex-none"
              />
              <button
                type="submit"
                disabled={pending}
                className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-3 rounded-xl bg-guild-accent px-5 font-bold text-zinc-950 hover:bg-guild-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent active:bg-guild-pressed disabled:cursor-wait"
              >
                {pending ? labels.pending : labels.subscribe}
                <ArrowRight aria-hidden="true" className="size-5" />
              </button>
            </div>
            {result && (
              <p role="alert" id="newsletter-error" className="text-sm text-red-300">
                {labels[result]}
              </p>
            )}
          </Field>
          {active && <TurnstileWidget key={attempt} id="newsletter-turnstile" action="newsletter" onToken={setToken} />}
        </FieldGroup>
      )}
      <div role="status">
        {result === 'success' && (
          <p className="flex min-h-12 items-center gap-3 font-semibold">
            <Check aria-hidden="true" className="size-5 shrink-0 text-guild-accent" />
            {labels.success}
          </p>
        )}
      </div>
    </form>
  );
}
