import { AUTHORING_HOST_CASE_IDS } from './coding-authoring-browser-contracts.mts';
import { LEARNER_HOST_CASE_IDS } from './coding-learner-browser-contracts.mts';
import { CORE_CODING_PROOF_CASE_IDS, CORE_CODING_TECHNICAL_CASE_IDS, CORE_CODING_SUBMISSION_CASE_IDS, CORE_CODING_WORKER_CASE_IDS, CORE_CODING_TIMEOUT_CASE_IDS, CORE_CODING_CANCELLATION_CASE_IDS } from './coding-cycle-core-contracts.mts';
import { CODING_VALIDATION_DELIVERIES, CODING_VALIDATION_STATUSES, CODING_VALIDATION_SUITES } from './coding-validation-contracts.mts';
import type {
  CodingProofKind, CodingValidationCase, CodingValidationFamily,
  CodingValidationSuite,
} from './coding-validation-contracts.mts';

const both = ['function', 'standard-io'] as const;
const forbiddenData = ['tokens', 'cookies', 'passwords', 'private cases', 'reference solutions', 'raw authoring/submission payloads'] as const;
export const CODING_VALIDATION_SOURCE_CASE_IDS: Readonly<Record<CodingProofKind, readonly string[]>> = {
  'actual-host-coding-authoring': AUTHORING_HOST_CASE_IDS,
  'actual-host-coding-solving': LEARNER_HOST_CASE_IDS,
  'actual-host-coding-official-cycle': CORE_CODING_PROOF_CASE_IDS,
  'actual-runtime-coding-authoring-validation': ['CG-AUTHOR-VALIDATE-001', 'CG-AUTHOR-RESET-001'],
  'actual-contract-coding-parity': ['CG-CONTRACT-PARITY-001', 'CG-CONTRACT-IDENTITY-001'],
  'actual-runtime-coding-consumers': ['CG-EMCEPTION-CONSUMERS-001'],
};

type CaseInput = Pick<CodingValidationCase, 'id' | 'title' | 'suite' | 'requirements' | 'steps' | 'expected'> &
  Partial<Omit<CodingValidationCase, 'id' | 'title' | 'suite' | 'requirements' | 'steps' | 'expected'>>;

function defineCase(input: CaseInput): CodingValidationCase {
  return {
    families: both, scope: 'core', delivery: 'coding-completion', owner: 'harness', personas: ['instructor', 'learnerA', 'learnerB'],
    preconditions: ['Use owned synthetic addition exercises, exact pinned assets and independent real Member sessions.'],
    layers: ['browser', 'api'], forbiddenData, source: null,
    baseline: { status: 'harness-gap', reason: 'The named end-to-end oracle is not qualified yet.', tracking: `CODE-E2E-03/04:${input.id}` },
    ...input,
  };
}

function expected(ui: string, api: string, grading = 'No official submission, score or gradebook mutation is caused by local authoring/practice.',
  release = 'Local authoring/practice does not release a result.',
  audit = 'Effects remain attributable to the authenticated actor and the intended tenant/revision.'): CodingValidationCase['expected'] {
  return { ui: [ui], api: [api], grading: [grading], release: [release], audit: [audit] };
}

type HostSpec = readonly [id: string, title: string, families: readonly CodingValidationFamily[], requirements: readonly string[], ui: string, api: string];
function hostCases(kind: CodingProofKind, suite: CodingValidationSuite, entries: readonly HostSpec[]): CodingValidationCase[] {
  return entries.map(([id, title, families, requirements, ui, api]) => defineCase({
    id, title, families, requirements, suite,
    owner: kind === 'actual-host-coding-authoring' ? 'web' : 'coding-surface',
    steps: [title, 'Apply the original complete host oracle, including cleanup, and retain its source identity.'],
    expected: expected(ui, api), source: { kind, caseId: id },
    baseline: { status: 'partial', reason: 'Bounded host evidence exists; canonical human review and integrated acceptance remain open.', tracking: `CODE-E2E-01:${id}` },
  }));
}

const authoring = hostCases('actual-host-coding-authoring', 'authoring', [
  ['UX04-C-function-draft', 'Save and reopen a scalar function draft', ['function'], ['CS-REF-02', 'CS-REF-06', 'CS-REF-07'], 'Signature, typed cases and starter reopen unchanged.', 'Authorized draft reads agree with the persisted revision.'],
  ['UX04-C-standard-io-draft', 'Save and reopen an input/output draft', ['standard-io'], ['CS-REF-01', 'CS-REF-06', 'CS-REF-07'], 'Problem, files and input/output cases reopen unchanged.', 'Authorized draft reads agree with the persisted revision.'],
  ['UX04-C-function-publish', 'Publish the authored function definition', ['function'], ['CS-REF-02', 'CS-REF-06'], 'Publish acknowledgement matches the edited function.', 'Publication reads identify the published immutable definition.'],
  ['UX04-C-standard-io-publish', 'Publish the authored input/output definition', ['standard-io'], ['CS-REF-01', 'CS-REF-06'], 'Publish acknowledgement matches the edited input/output exercise.', 'Publication reads identify the published immutable definition.'],
  ['UX04-C-conflict-recovery', 'Recover from a stale authoring revision', both, ['CS-REF-07'], 'Conflict is visible and local edits are not silently discarded.', 'The stale write does not overwrite the newer revision.'],
  ['UX04-C-failed-save', 'Retain edits after a failed save', both, ['CS-REF-07'], 'Failed save remains unsaved and recoverable.', 'The failed command does not claim a persistence acknowledgement.'],
  ['UX04-C-context', 'Keep authoring actor and lesson context separate', both, ['CS-REF-07', 'CS-REF-09'], 'Switching lessons preserves only the correct draft.', 'No edit is persisted to the other lesson or actor.'],
  ['UX04-C-layout', 'Keep basic authoring controls reachable', both, ['CS-REF-17'], 'Controls and focus remain reachable in the tested layouts.', 'Layout changes do not alter the draft.'],
]);

const solving = hostCases('actual-host-coding-solving', 'solving', [
  ['UX05-A3-standard-io-solve', 'Solve input/output with public and custom input', ['standard-io'], ['CS-REF-03', 'CS-REF-11', 'CS-REF-13'], 'Edited code and deterministic stdin produce the specified local result.', 'The owner definition is unchanged and public delivery stays redacted.'],
  ['UX05-A3-function-solve', 'Solve a scalar function without transport boilerplate', ['function'], ['CS-REF-04', 'CS-REF-13'], 'Typed input runs the edited function without a learner-written transport main.', 'The owner definition is unchanged and public delivery stays redacted.'],
  ['UX05-A3-preview-isolation', 'Keep instructor learner-preview nonacademic and redacted', both, ['CS-REF-09', 'CS-REF-19'], 'Preview uses the solving surface and independent scratch state.', 'Preview causes no authoring or academic mutation.'],
  ['UX05-A3-scratch-isolation', 'Keep learner scratch cases separate from teacher cases', both, ['CS-REF-14'], 'Scratch changes do not replace the public teacher cases or invent expected values.', 'Teacher cases, attempts and gradebook remain unchanged.'],
  ['UX05-A3-stale-cancel', 'Cancel a local run and discard stale completion', both, ['CS-REF-08', 'CS-REF-12'], 'Cancelled/stale execution does not become a current success.', 'Cancelling local practice creates no academic mutation.'],
  ['UX05-A3-context-isolation', 'Restore learner edits only in their owned context', both, ['CS-REF-07', 'CS-REF-09'], 'Independent learners and revisions do not share workspace state.', 'A learner cannot read a full owner definition.'],
  ['UX05-A3-layouts', 'Keep basic learner controls reachable', both, ['CS-REF-17'], 'Code, run controls and readable results fit the tested viewports.', 'Layout changes cause no academic or authoring mutation.'],
  ['UX05-A3-runtime-cleanup', 'Release runtime workers after local practice', both, ['CS-REF-12'], 'Leaving the surface ends its owned run.', 'No active worker or owned cleanup failure remains.'],
]);

const officialSpecs: readonly (readonly [string, string, CodingValidationSuite, readonly CodingValidationFamily[], readonly string[], string])[] = [
  ['UX05-B-standard-io-capture-retry', 'Freeze and safely retry an input/output submission', 'submission', ['standard-io'], ['CS-REF-15', 'CS-REF-22'], 'Exact visible files survive a committed-but-lost acknowledgement; replay has one attempt and round.'],
  ['UX05-B-function-capture-retry', 'Freeze and safely retry a function submission', 'submission', ['function'], ['CS-REF-15', 'CS-REF-22'], 'Exact visible files survive a committed-but-lost acknowledgement; replay has one attempt and round.'],
  ['UX05-C-standard-io-frozen-review', 'Review frozen input/output work after republication', 'review', ['standard-io'], ['CS-REF-06', 'CS-REF-16'], 'Instructor source/revision and automated result belong to the submitted snapshot, not the new draft.'],
  ['UX05-C-function-frozen-review', 'Review frozen function work after republication', 'review', ['function'], ['CS-REF-06', 'CS-REF-16'], 'Instructor source/revision and automated result belong to the submitted snapshot, not the new draft.'],
  ['UX05-C-standard-io-withheld-release', 'Withhold and release input/output feedback', 'release', ['standard-io'], ['CS-REF-09', 'CS-REF-16'], 'Hidden result stays absent until release; feedback and score survive reload and a fresh learner session.'],
  ['UX05-C-function-withheld-release', 'Withhold and release function feedback', 'release', ['function'], ['CS-REF-09', 'CS-REF-16'], 'Hidden result stays absent until release; feedback and score survive reload and a fresh learner session.'],
  ['UX05-BC-wrong-answer', 'Distinguish known correct and incorrect work in both families', 'review', both, ['CS-REF-05', 'CS-REF-13'], 'Each family has its own correct and incorrect official flow with independent expected integer scores.'],
  ['UX05-BC-context-isolation', 'Keep official learner attempts and released results separate', 'access', both, ['CS-REF-07', 'CS-REF-09', 'CS-REF-16'], 'Each learner sees only their own snapshot and permitted released feedback.'],
  ['UX05-BC-cleanup', 'Reset only the owned official course after the shared web cycle', 'consumer', both, ['CS-REF-12'], 'Shared web reset succeeds and no browser worker, private leak or cleanup failure remains.'],
];
const official = officialSpecs.map(([id, title, suite, families, requirements, oracle]) => defineCase({
  id, title, suite, families, requirements, owner: 'assessments',
  steps: [title, 'Complete all four real-host correct/incorrect flows and the original full official oracle.'],
  expected: expected(oracle, 'Authorized runtime reads agree with the UI and exact immutable submission.',
    'Correct work scores 10000/10000 and incorrect work 0/10000 in the isolated fixture, with one attempt and round.',
    'Withheld score/feedback remains hidden; only explicit release exposes it to the correct learner.',
    'Frozen revision, actor and round are preserved through review/release and retries.'),
  source: { kind: 'actual-host-coding-official-cycle', caseId: id },
  baseline: { status: 'partial', reason: 'The bounded four-flow official host proof is qualified locally; broader negatives, gradebook, CI and human acceptance remain open.', tracking: `CODE-E2E-01:${id}` },
}));

const technicalSpecs = [
  ['COMPILE', 'Compile invalid source', 'A compiler failure is distinguishable from a wrong answer; no successful execution is invented.'],
  ['RUNTIME', 'Execute a program that fails at runtime', 'A runtime failure preserves its technical category and cannot become a successful or ordinary wrong-answer result.'],
  ['TIMEOUT', 'Execute a program beyond its runtime budget', 'The program time budget is enforced independently of preparation; timeout remains identifiable.'],
  ['CANCEL', 'Cancel official execution', 'Cancellation stops owned execution and never finalizes a fabricated academic result.'],
  ['WORKER', 'Run with an unavailable official worker', 'Unavailable infrastructure stays a technical failure and cannot award an arbitrary zero grade.'],
  ['SUBMISSION', 'Submit missing, malformed or protected file edits', 'Invalid response fails closed; it cannot run another family, replace protected files or create a successful grade.'],
] as const;
const familyNegatives = both.flatMap((family) => [
  ...technicalSpecs.map(([operation, title, oracle]) => {
    const id = `CG-${family.toUpperCase()}-${operation}-001`;
    const integrated = [...CORE_CODING_TECHNICAL_CASE_IDS, ...CORE_CODING_SUBMISSION_CASE_IDS, ...CORE_CODING_WORKER_CASE_IDS, ...CORE_CODING_TIMEOUT_CASE_IDS, ...CORE_CODING_CANCELLATION_CASE_IDS].some((value) => value === id);
    return defineCase({
      id, title: `${title}: ${family}`, suite: 'failure',
      families: [family], requirements: ['CS-REF-09', 'CS-REF-12', 'CS-REF-13'], owner: 'code-adapter',
      steps: [title, 'Observe the official execution state and learner/instructor views through authorized contracts.'],
      expected: expected('The UI exposes an actionable outcome with no fake passing result.', oracle, oracle,
        'No unearned successful result or infrastructure-derived zero grade is released.',
        'The failure remains associated with its submission, revision, handler and round.'),
      source: integrated ? { kind: 'actual-host-coding-official-cycle', caseId: id } : null,
    });
  }),
  defineCase({ id: `CG-${family.toUpperCase()}-REGRADE-001`, title: `Regrade frozen ${family} work`, suite: 'review', families: [family],
    requirements: ['CS-REF-06', 'CS-REF-15', 'CS-REF-16'], owner: 'assessments', delivery: 'shared-grading',
    steps: ['Release the original round, change the author draft and open a justified regrade.', 'Inspect current and historical rounds as authorized personas.'],
    expected: expected('The reviewer still sees the frozen response and definition.', 'Official reads identify the original revision, handler and submitted files.',
      'A new round preserves history and evaluates the frozen work.', 'A superseded round cannot overwrite the active released result.', 'Actor, reason, old/new rounds and their causal identity remain inspectable.'),
  }),
  defineCase({ id: `CG-${family.toUpperCase()}-OVERRIDE-001`, title: `Override an automated ${family} score`, suite: 'review', families: [family],
    requirements: ['CS-REF-16'], owner: 'assessments', delivery: 'shared-grading',
    steps: ['Submit known incorrect work, then enter a different justified instructor score.', 'Compare proposal, final result and released learner feedback.'],
    expected: expected('The instructor can distinguish the automated proposal and their final correction.', 'Runtime reads retain the automated evidence and final instructor result.',
      'The explicit instructor score, not the earlier proposal, becomes final.', 'The learner sees the instructor-approved value only after release.', 'Instructor actor and review round remain attributable.'),
  }),
  defineCase({ id: `CG-${family.toUpperCase()}-GRADEBOOK-001`, title: `Project the released ${family} result into the course gradebook`, suite: 'gradebook', families: [family],
    requirements: ['CS-REF-15', 'CS-REF-16', 'CS-REF-22'], owner: 'courses', delivery: 'shared-grading',
    steps: ['Use explicit positive-weight and zero-weight groups and known correct/incorrect work.', 'Compare official results, per-assessment grade, weighted totals and practice isolation before/after release and replay.'],
    expected: expected('Learner gradebook and activity report the same permitted grade.', 'Authorized course gradebook reads agree with released integer score/maxScore.',
      'Positive weight contributes exactly once; zero weight and local practice do not change the course total.', 'Withheld results do not become learner-visible through the gradebook.', 'Submission and review-round identity explain each gradebook contribution.'),
  }),
]);

const basicGradebook = both.map(family => defineCase({
  id: `CG-${family.toUpperCase()}-BASIC-GRADEBOOK-001`,
  source: { kind: 'actual-host-coding-official-cycle', caseId: `CG-${family.toUpperCase()}-BASIC-GRADEBOOK-001` },
  title: `Read released ${family} grades and the simple course total`,
  suite: 'gradebook', families: [family], owner: 'courses',
  requirements: ['CS-REF-15', 'CS-REF-16', 'CS-REF-22'],
  steps: ['Use known correct and incorrect work in the two-family course with its simple grade group.',
    'Compare authorized gradebook, activity and official reads before release and after refresh and a fresh learner sign-in.'],
  expected: expected('The activity and gradebook display the same permitted assessment score/maxScore.',
    'Fresh authenticated reads agree with each released official score/maxScore and the independent fixture expectation.',
    'The simple course total agrees with the released assessment results; practice has no academic effect.',
    'Withheld scores and feedback stay hidden and add no unauthorized gradebook contribution.',
    'Every contribution identifies the intended assessment, learner, immutable submission and review round.'),
}));

const access = (['OUTSIDER', 'UNENROLLED', 'REVIEWER', 'TENANT'] as const).map((key) => defineCase({
  id: `CG-ACCESS-${key}-001`, title: `Deny ${key.toLowerCase()} access through known direct URLs`, suite: 'access',
  source: { kind: 'actual-host-coding-official-cycle', caseId: `CG-ACCESS-${key}-001` },
  requirements: ['CS-REF-09', 'CS-REF-16'], owner: 'assessments',
  personas: key === 'TENANT' ? ['other-tenant'] : key === 'REVIEWER' ? ['unreviewed-member'] : ['outsider'],
  preconditions: [key === 'UNENROLLED' ? 'The Member has no active enrollment, including the inactive-enrollment case.' : 'Use an independent Member with no applicable access to the target course/submission.'],
  steps: ['Open known activity, private definition, submission, grader and result URLs.', 'Attempt start, read, edit, review and release through their official endpoints.'],
  expected: expected('No private work, controls, score or feedback is exposed.', 'Each unauthorized operation is denied; the resource is not returned as accessible empty data.',
    'No unauthorized academic mutation occurs.', 'No result is disclosed or released to the unauthorized actor.', 'Authenticated actor/tenant controls remain enforced on reads and writes.'),
}));

const remaining = [
  defineCase({ id: 'CG-AUTHOR-VALIDATE-001', title: 'Validate the current candidate using reference and incorrect solutions', suite: 'authoring',
    source: { kind: 'actual-runtime-coding-authoring-validation', caseId: 'CG-AUTHOR-VALIDATE-001' },
    requirements: ['CS-REF-01', 'CS-REF-02', 'CS-REF-05', 'CS-REF-19'], owner: 'coding-surface',
    steps: ['Validate both candidate families using synthetic reference and deliberately incorrect solutions.', 'Edit the candidate and prove the previous validation is stale.'],
    expected: expected('Correct/wrong diagnostics and stale state agree with the candidate.', 'Author test runs remain separate from official submissions.'),
  }),
  defineCase({ id: 'CG-AUTHOR-RESET-001', title: 'Apply family/environment/reset changes only after confirming their impact', suite: 'authoring',
    source: { kind: 'actual-runtime-coding-authoring-validation', caseId: 'CG-AUTHOR-RESET-001' },
    requirements: ['CS-REF-08'], owner: 'coding-surface',
    steps: ['Make a destructive candidate change, cancel it and compare the unchanged draft.', 'Confirm it and verify one atomic change with stale success cleared.'],
    expected: expected('Impact is explained, cancellation is lossless and confirmation is atomic.', 'Persistence receives only the confirmed candidate state.'),
  }),
  defineCase({ id: 'CG-CONTRACT-PARITY-001', title: 'Keep TypeScript/C# canonical definition, publication and response contracts aligned', suite: 'contract',
    source: { kind: 'actual-contract-coding-parity', caseId: 'CG-CONTRACT-PARITY-001' },
    requirements: ['CS-REF-06', 'CS-REF-22'], owner: 'grading-adapter-code', layers: ['contract', 'api'],
    steps: ['Run shared fixtures for each family in TypeScript and the backend CodeAdapter.', 'Compare normalized publication, response and protected/public projections.'],
    expected: expected('Host representations follow the canonical contract.', 'Definition, delivery and response snapshots preserve their declared identity.',
      'Only the adapter translates code into generic grading contracts.'),
    baseline: { status: 'partial', reason: 'Shared adapter fixtures have recorded contract evidence; integrated qualification is still required.', tracking: 'CODE-E2E-03:parity' },
  }),
  defineCase({ id: 'CG-CONTRACT-IDENTITY-001', title: 'Reject unknown assessment, handler, version, schema or runtime identity', suite: 'contract',
    source: { kind: 'actual-contract-coding-parity', caseId: 'CG-CONTRACT-IDENTITY-001' },
    requirements: ['CS-REF-21', 'CS-REF-22'], owner: 'code-adapter', layers: ['contract', 'api'],
    steps: ['Mutate one canonical identity at a time and submit through the relevant official boundary.'],
    expected: expected('The incompatible identity has an explicit failure.', 'Unknown identity fails closed without another handler or schema fallback.', 'No unrecognized binding creates a grade.'),
    baseline: { status: 'partial', reason: 'Adapter and frozen-artifact contracts exist; official negative selection remains unqualified.', tracking: 'CODE-E2E-03:identity' },
  }),
  defineCase({ id: 'CG-PROJECTION-PRIVATE-001', title: 'Deny private definitions and protected-file replacement for learners', suite: 'access',
    source: { kind: 'actual-host-coding-official-cycle', caseId: 'CG-PROJECTION-PRIVATE-001' },
    requirements: ['CS-REF-09', 'CS-REF-19'], owner: 'code-adapter',
    steps: ['Inspect authorized learner delivery, response, workspace and evidence.', 'Attempt a protected-file edit and direct private definition read.'],
    expected: expected('No private case or reference solution enters learner UI, logs or storage.', 'The owner can read the definition; learner access is denied and protected files cannot be replaced.', 'Tampering cannot produce a successful academic result.'),
    baseline: { status: 'partial', reason: 'A3 proves owner 200/learner 403 and redaction; broader tampering/evidence negatives remain open.', tracking: 'CODE-E2E-03:private-projection' },
  }),
  defineCase({ id: 'CG-EMCEPTION-CONSUMERS-001', title: 'Preserve affected independent SDK, IDE, runtime and artifact consumers', suite: 'consumer',
    source: { kind: 'actual-runtime-coding-consumers', caseId: 'CG-EMCEPTION-CONSUMERS-001' },
    requirements: ['CS-REF-12', 'CS-REF-20', 'CS-REF-21'], owner: 'emception', layers: ['contract', 'architecture', 'runtime'],
    steps: ['Run affected public SDK, IDE/executor import and frozen artifact regressions for the exact source/artifact scope.'],
    expected: expected('Existing independent consumers retain their supported behavior.', 'Public SDK contracts preserve dependency direction and reject incompatible artifacts.'),
    baseline: { status: 'partial', reason: 'Qualified scoped regressions are retained; final changed-consumer and CI acceptance remains open.', tracking: 'CODE-E2E-00:affected-consumers' },
  }),
  defineCase({ id: 'CG-MANUAL-CORE-001', title: 'Complete the instructor and learner academic walkthrough in the shared web lab', suite: 'manual',
    requirements: ['CS-REF-01', 'CS-REF-02', 'CS-REF-03', 'CS-REF-04', 'CS-REF-16', 'CS-REF-17'], owner: 'web', layers: ['human', 'browser', 'api'],
    steps: ['Follow manual-core.md for correct and incorrect work in both families.', 'Record instructor/learner review, withholding, release, gradebook and fresh-session observations.'],
    expected: expected('Human task completion, recovery and feedback are recorded independently of automated screenshots.', 'Permitted UI state agrees with authorized official reads.',
      'The human verifies known correct and incorrect official outcomes.', 'The learner observes only explicitly released results.', 'The reviewer records the exact source and evidence accepted.'),
    baseline: { status: 'partial', reason: 'The user confirmed instructor/learner code execution only, not the complete academic walkthrough.', tracking: 'CODE-E2E-06:human-acceptance' },
  }),
  defineCase({ id: 'CG-CANVAS-001', title: 'Integrate proven graphical environments and canvas interactions', suite: 'capability', scope: 'phase-05', delivery: 'phase-05',
    requirements: ['CS-REF-10'], owner: 'coding-surface', layers: ['runtime', 'browser', 'human'],
    steps: ['Prove visible rendering, input, resize, stop and reopen using the selected existing environment.'],
    expected: expected('Inspected frames and input interactions show actual rendering.', 'The explicit environment/capability contract remains distinct from exercise family.'),
    baseline: { status: 'harness-gap', reason: 'Retained graphical findings belong to part 05; this transfer is not a pass.', tracking: 'CODE-CAP-01/02/05;CS-REF-10' },
  }),
  defineCase({ id: 'CG-UX-WORKBENCH-001', title: 'Qualify expanded instructor/learner workbench ergonomics', suite: 'ux', scope: 'phase-06', delivery: 'phase-06',
    requirements: ['CS-REF-17'], owner: 'coding-surface', layers: ['browser', 'human'],
    steps: ['Execute the part-06 task/viewport/keyboard review over the proved part-05 capabilities.'],
    expected: expected('Human task evidence proves panel, focus, resizing and layout ergonomics.', 'UI refinement preserves persisted and academic contracts.'),
    baseline: { status: 'harness-gap', reason: 'Broader UI/UX is assigned to part 06; basic usable core controls remain required now.', tracking: 'CODE-UXP-00/04;CS-REF-17' },
  }),
  defineCase({ id: 'CG-FUNCTION-COMPOUND-001', title: 'Keep the accepted compound-function limitation explicit', suite: 'capability', scope: 'accepted-limitation', delivery: 'accepted-limitation', families: ['function'],
    requirements: ['CS-REF-18'], owner: 'coding', layers: ['contract'],
    steps: ['Reject unsupported compound types while preserving the approved scalar scope.'],
    expected: expected('Unavailable compound types are not presented as supported.', 'Unsupported transport fails explicitly without a scalar fallback.'),
    baseline: { status: 'not-applicable', reason: 'CS-ADR-015 accepts the initial scalar scope; compound expansion still requires part-05 feasibility.', tracking: 'CS-ADR-015;EMC-GAP-001;CODE-CAP-03' },
  }),
];

export const CODING_VALIDATION_CASES: readonly CodingValidationCase[] = [...authoring, ...solving, ...official, ...familyNegatives, ...basicGradebook, ...access, ...remaining];

function nonemptyUnique(values: readonly string[]): boolean {
  return values.length > 0 && values.every((value) => typeof value === 'string' && value.trim().length > 0) && new Set(values).size === values.length;
}

export function assertCodingValidationCatalog(cases: readonly CodingValidationCase[]): void {
  if (!nonemptyUnique(cases.map((entry) => entry.id))) throw new TypeError('Catalog case IDs must be unique and nonempty.');
  for (const entry of cases) {
    if (!/^(?:UX04-C-|UX05-|CG-)[\w-]+$/.test(entry.id) || !entry.title.trim()) throw new TypeError('Invalid catalog case identity.');
    for (const list of [entry.families, entry.personas, entry.requirements, entry.preconditions, entry.steps, entry.layers, entry.forbiddenData]) {
      if (!nonemptyUnique(list)) throw new TypeError('Every catalog case requires nonempty unique contract fields.');
    }
    if (entry.families.some((family) => !both.includes(family)) ||
      !['core', 'phase-05', 'phase-06', 'accepted-limitation'].includes(entry.scope)) throw new TypeError('Invalid catalog case family or scope.');
    if (!CODING_VALIDATION_DELIVERIES.includes(entry.delivery) ||
      (entry.scope === 'core' ? !['coding-completion', 'shared-grading'].includes(entry.delivery) : entry.delivery !== entry.scope)) {
      throw new TypeError('Invalid catalog delivery ownership.');
    }
    if (!['coding', 'coding-surface', 'grading-adapter-code', 'code-adapter', 'assessments', 'courses', 'web', 'harness', 'emception'].includes(entry.owner) ||
      !CODING_VALIDATION_SUITES.includes(entry.suite) ||
      entry.layers.some((layer) => !['contract', 'api', 'browser', 'runtime', 'human', 'architecture'].includes(layer)) ||
      entry.personas.some((persona) => !['instructor', 'learnerA', 'learnerB', 'outsider', 'unreviewed-member', 'other-tenant'].includes(persona))) {
      throw new TypeError('Invalid catalog case owner, suite, layer or persona.');
    }
    if (entry.requirements.some((value) => !/^CS-REF-(?:0[1-9]|1\d|2[0-2])$/.test(value))) throw new TypeError('Invalid catalog requirement ID.');
    if (!CODING_VALIDATION_STATUSES.includes(entry.baseline.status) || !entry.baseline.reason.trim() || !entry.baseline.tracking.trim()) {
      throw new TypeError('Catalog status needs its reason and tracking.');
    }
    if (Object.keys(entry.expected).length !== 5) throw new TypeError('Catalog oracles require every declared layer.');
    for (const key of ['ui', 'api', 'grading', 'release', 'audit'] as const) {
      const list = entry.expected[key];
      if (!nonemptyUnique(list) || list.some((value) => /\b(?:database|RubricScoresPayload|incidental log)\b/i.test(value))) {
        throw new TypeError('A catalog oracle must use an authorized observable contract.');
      }
    }
    if (entry.source && (entry.source.caseId !== entry.id || !CODING_VALIDATION_SOURCE_CASE_IDS[entry.source.kind]?.includes(entry.id))) {
      throw new TypeError('A catalog source must preserve a known complete source obligation.');
    }
  }
  for (const [kind, ids] of Object.entries(CODING_VALIDATION_SOURCE_CASE_IDS)) for (const id of ids) {
    if (cases.filter((entry) => entry.id === id && entry.source?.kind === kind).length !== 1) {
      throw new TypeError('The catalog must preserve every original host source case.');
    }
  }
}

function strings(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((entry: unknown) => typeof entry === 'string');
}

export function selectCodingValidationCases(value: unknown = {}): readonly CodingValidationCase[] {
  assertCodingValidationCatalog(CODING_VALIDATION_CASES);
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some((key) => !['ids', 'families', 'suites', 'scope', 'delivery'].includes(key))) {
    throw new TypeError('Invalid coding case selection.');
  }
  const delivery = 'delivery' in value ? value.delivery : undefined;
  if (delivery !== undefined && !CODING_VALIDATION_DELIVERIES.some(known => known === delivery)) throw new TypeError('Unknown coding delivery selection.');
  const scope = 'scope' in value && value.scope !== undefined ? value.scope : delivery === undefined ? 'core' : undefined;
  const families = 'families' in value ? value.families : undefined;
  const suites = 'suites' in value ? value.suites : undefined;
  const ids = 'ids' in value ? value.ids : undefined;
  if (scope !== undefined && (typeof scope !== 'string' || !['core', 'phase-05', 'phase-06', 'accepted-limitation'].includes(scope))) throw new TypeError('Unknown coding selection scope.');
  if (families !== undefined && (!strings(families) || !nonemptyUnique(families) || families.some((family) => !both.some((known) => known === family)))) {
    throw new TypeError('Select unique known coding families.');
  }
  if (ids !== undefined && (!strings(ids) || !nonemptyUnique(ids) || ids.some((id) => !CODING_VALIDATION_CASES.some((entry) => entry.id === id)))) {
    throw new TypeError('Select unique known coding case IDs.');
  }
  if (suites !== undefined && (!strings(suites) || !nonemptyUnique(suites) || suites.some(suite => !CODING_VALIDATION_SUITES.some(known => known === suite)))) {
    throw new TypeError('Select unique known coding suites.');
  }
  const required = CODING_VALIDATION_CASES.filter((entry) => (scope === undefined || entry.scope === scope) &&
    (delivery === undefined || entry.delivery === delivery) &&
    (!families || entry.families.some((family) => families.includes(family))) &&
    (!suites || suites.includes(entry.suite)));
  const selected = required.filter(entry => !ids || ids.includes(entry.id));
  if (!selected.length || ids?.some((id) => !selected.some((entry) => entry.id === id))) {
    throw new TypeError('A requested coding case is outside the selected family/scope.');
  }
  if (delivery !== undefined && selected.length !== required.length) throw new TypeError('A delivery selection cannot omit required case obligations.');
  return selected;
}
