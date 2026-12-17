import type { ConsentWindow } from '@/lib/consent/consent-mode';
import { readConsent } from '@/lib/consent/store';
import { createDataLayerEmitter, HOME_JOURNEY_EVENT } from './events';

const KEY = 'gg:home-journey';
const TTL = 30 * 60 * 1000;
const placements = ['feature', 'latest', 'invitation', 'project', 'course', 'opportunities', 'playtest', 'guide', 'community'] as const;
type Placement = (typeof placements)[number];
type Step = 'view' | 'content_click' | 'join_click' | 'signup_start' | 'membership';
type Journey = { started: number; placement?: Placement; step: Step };
const emitter = createDataLayerEmitter(readConsent);

function validPlacement(value: unknown): value is Placement {
  return placements.some((placement) => placement === value);
}

// One consented journey per tab and half hour. Never persist a URL, title,
// account identifier or email. Expired or unrecognised state can't convert.
function currentJourney(): Journey | undefined {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return;
  const state = JSON.parse(raw) as Journey;
  if (!state || !Number.isFinite(state.started) || state.started > Date.now() || Date.now() - state.started >= TTL) return;
  if (state.step === 'view') return { step: 'view', started: state.started };
  if (!validPlacement(state.placement) || !['content_click', 'join_click', 'signup_start', 'membership'].includes(state.step)) return;
  return { step: state.step, started: state.started, placement: state.placement };
}

function record(state: Journey) {
  const layer = ((window as ConsentWindow).dataLayer ??= []) as Record<string, unknown>[];
  if (emitter.push(layer, HOME_JOURNEY_EVENT, { home_step: state.step, home_placement: state.placement ?? 'home' })) {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  }
}

export function trackHomeView() {
  try {
    if (readConsent()?.analytics && !currentJourney()) record({ step: 'view', started: Date.now() });
  } catch {
    /* Private browsing may block storage. */
  }
}

export function trackHomeClick(placement: string | undefined, join: boolean) {
  try {
    if (!validPlacement(placement) || !readConsent()?.analytics) return;
    const current = currentJourney();
    if (!current || current.step === 'membership') return;
    record({ started: current.started, placement, step: join ? 'join_click' : 'content_click' });
  } catch {
    /* Tracking cannot interrupt navigation. */
  }
}

export function trackHomeSignup(step: 'signup_start' | 'membership', confirm?: () => boolean) {
  try {
    if (!readConsent()?.analytics) return;
    const current = currentJourney();
    if (!current?.placement) return;
    if (step === 'signup_start' && (current.step === 'content_click' || current.step === 'join_click')) {
      record({ ...current, step });
    } else if (step === 'membership' && current.step === 'signup_start' && confirm?.()) {
      record({ ...current, step });
    }
  } catch {
    /* Tracking cannot interrupt sign-up. */
  }
}
