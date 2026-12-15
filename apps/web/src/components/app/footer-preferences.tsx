'use client';

import { ArrowUpRight, ChevronDown, Globe, ShieldCheck, Bug, X } from 'lucide-react';
import { useId, useRef, useState, type ReactNode } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@game-guild/ui/components/dropdown-menu';
import { reopenConsentBanner } from '@/lib/consent/store';
import { stripLocalePrefix } from '@/lib/auth/protected-routes';
import { routing } from '@/i18n/routing';

const languageNames = { 'en-US': 'English', 'pt-BR': 'Português' };

export function FooterSection({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-t border-white/10 sm:border-0">
      <h2 aria-label={title} className="text-sm font-semibold text-white sm:mb-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          className="flex min-h-12 w-full items-center justify-between rounded-md focus-visible:outline-2 focus-visible:outline-guild-accent sm:hidden"
          onClick={() => setOpen((value) => !value)}
        >
          {title}
          <ChevronDown aria-hidden="true" className={open ? 'size-4 rotate-180' : 'size-4'} />
        </button>
        <span className="hidden sm:inline">{title}</span>
      </h2>
      <ul id={id} className={open ? 'list-none pb-3 sm:pb-0' : 'hidden list-none sm:block'}>
        {children}
      </ul>
    </div>
  );
}

export function LanguageSelect({ label, locale }: { label: string; locale: string }) {
  const current = routing.locales.find((value) => value === locale) ?? routing.defaultLocale;
  function changeLanguage(value: unknown) {
    const next = routing.locales.find((candidate) => candidate === value);
    if (!next || next === current) return;

    // Reload the localized document to update html[lang]. The proxy records
    // the explicit selection and canonicalizes the default locale.
    const url = new URL(window.location.href);
    const path = stripLocalePrefix(url.pathname);
    url.pathname = '/' + next + (path === '/' ? '' : path);
    window.location.assign(url);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-zinc-300 hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-guild-accent">
        <Globe className="hidden size-4 min-[22.5rem]:block" aria-hidden="true" />
        <span className="sr-only">{label}</span>
        <span lang={current}>{languageNames[current]}</span>
        <ChevronDown aria-hidden="true" className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" sideOffset={6} className="dark min-w-44">
        <DropdownMenuRadioGroup aria-label={label} value={current} onValueChange={changeLanguage}>
          {routing.locales.map((value) => (
            <DropdownMenuRadioItem key={value} value={value} lang={value} className="min-h-11 cursor-pointer">
              {languageNames[value]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type PreferencesProps = { className: string; label: string; hasTracking: boolean; necessary: string; close: string };

export function CookiePreferences({ className, label, hasTracking, necessary, close }: PreferencesProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => (hasTracking ? reopenConsentBanner() : dialog.current?.showModal())}>
        {label}
      </button>
      {!hasTracking && (
        <dialog
          ref={dialog}
          aria-label={label}
          className="m-auto max-w-[min(26rem,90vw)] rounded-xl border border-white/15 bg-zinc-900 p-6 text-white backdrop:bg-black/65"
        >
          <h2 className="text-xl font-semibold">{label}</h2>
          <p className="my-5 leading-relaxed text-zinc-300">{necessary}</p>
          <button type="button" className="min-h-11 rounded-lg bg-guild-accent px-5 font-semibold text-zinc-950" onClick={() => dialog.current?.close()}>
            {close}
          </button>
        </dialog>
      )}
    </>
  );
}

type ReportProps = { className: string; label: string; security: string; securityHint: string; bug: string; hint: string; close: string };

export function ReportProblem({ className, label, security, securityHint, bug, hint, close }: ReportProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const choices = [
    { text: security, description: securityHint, icon: ShieldCheck, href: 'https://github.com/gameguild-gg/gameguild/security/policy' },
    { text: bug, description: hint, icon: Bug, href: 'https://github.com/gameguild-gg/gameguild/issues/new?template=bug_report.yml' },
  ];
  return (
    <>
      <button type="button" aria-haspopup="dialog" className={className} onClick={() => dialog.current?.showModal()}>
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-label={label}
        className="m-auto max-h-[90dvh] w-[min(30rem,92vw)] rounded-2xl border border-white/15 bg-guild-panel p-5 text-white backdrop:bg-black/70 sm:p-7"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-2xl font-semibold tracking-tight">{label}</h2>
          <button
            type="button"
            aria-label={close}
            className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-white/10 focus-visible:outline-guild-accent"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        {choices.map(({ text, description, icon: Icon, href }) => (
          <a key={href} href={href} className="group flex items-start gap-3 border-t border-white/10 py-5 last:pb-2 focus-visible:outline-guild-accent">
            <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-guild-accent" />
            <div>
              <p className="font-semibold group-hover:text-guild-accent">{text}</p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">{description}</p>
            </div>
            <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0" />
          </a>
        ))}
      </dialog>
    </>
  );
}
