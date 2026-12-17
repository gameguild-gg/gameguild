import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { chromium, expect, type Browser, type BrowserContext, type Locator, type Page, type Worker } from 'playwright/test';
import type { CodingAssignmentContent, Test } from '../src/lib/coding-assignment/types';
import { CODE_TOOLCHAIN_V3 } from '@game-guild/grading-executor-code/toolchain-binding';
import { verifyCodingCycleToolchain } from './coding-cycle-toolchain-support.mjs';
import type { CodeSubmissionEnvelope } from '@game-guild/grading-adapter-code';
import type { CoreCodingEvidence, CoreCodingFlowEvidence, CoreCodingTechnicalFlowEvidence, CoreCodingSubmissionNegativeEvidence, CoreCodingWorkerNegativeEvidence, CoreCodingTimeoutNegativeEvidence, CoreCodingCancellationNegativeEvidence } from './coding-cycle-core-contracts.mjs';
import { CORE_CODING_PROOF_CASE_IDS, CORE_CODING_TECHNICAL_CASE_IDS, CORE_CODING_SUBMISSION_CASE_IDS, CORE_CODING_WORKER_CASE_IDS, CORE_CODING_TIMEOUT_CASE_IDS, CORE_CODING_CANCELLATION_CASE_IDS, CORE_CODING_BASIC_GRADEBOOK_CASE_IDS, assertCoreCodingSnapshotUnchanged, invalidCoreCodingResponses } from './coding-cycle-core-contracts.mts';
import type { CoreCodingWorkerControl } from './coding-cycle-worker-control.mts';
import type { CodingReviewerStaleEvidence, CodingReviewerConcurrentEvidence } from './coding-navigation-contracts.mts';
import type { CodingStaffReviewEvidence } from './coding-navigation-contracts.mts';
import { CODING_STAFF_REVOKED_OPERATIONS, CODING_STAFF_REVOKED_ROUTES, type CodingStaffRevocationEvidence } from './coding-navigation-contracts.mts';
import { observeCoreRequestCancellation } from './coding-cycle-cancellation-control.mts';
import type { CodingDiagnosticEvidence, CodingReviewFeedbackEvidence } from './coding-feedback-contracts.mts';
import { inCodingFeedbackThemes, observeCodingTextContrast } from './coding-feedback-browser-support.mts';
import { CODING_NAVIGATION_LOCALES, CODING_ACCESS_OPERATIONS, CODING_ACCESS_UI_ROUTES, CODING_INACTIVE_ACCESS_OPERATIONS, CODING_LEARNER_AGGREGATES, assertCodingReviewerWrongAnswerDiagnostic, type CodingNavigationEvidence, type CodingAccessEvidence, type CodingReviewerThemeEvidence, type CodingReviewerSelectionEvidence, type CodingReviewerViewportEvidence, type CodingReviewerLocalEvidence, type CodingAccessUiEvidence, type CodingInactiveEnrollmentEvidence, type CodingOtherTenantEvidence, type CodingOtherTenantAccessEvidence } from './coding-navigation-contracts.mts';
import { learnerCodingNavigation, reviewerCodingNavigation, reviewerCodingListNavigation, codingReviewerDestinations, observeCodingUiDenial, assertCodingControlUnobscured, assertCodingEditorReachable, checkCodingMobileNavigation, selectCodingHostTheme, submitCodingReviewerActionsTogether } from './coding-navigation-browser-support.mts';
import { assertRenderedEditorSource } from './coding-cycle-editor-support.mjs';
import { observeCodingRoute } from './coding-route-observation.mjs';
import { CODING_RESULT_RECOVERY_FAULTS, selectCodingMonacoTransport, type CodingResultRecoveryEvidence } from './coding-result-recovery-contracts.mts';
import { assertCodingBasicGradebook, type CodingBasicGradebookEvidence } from './coding-basic-gradebook-contracts.mts';
import { observeCodingResponsePrivacy } from './coding-response-privacy.mts';
import { observeCodingLearnerPrivacy, type CodingLearnerPrivacyCollector } from './coding-private-browser-observation.mts';
import { CODING_PRIVATE_PROJECTION_CASE_ID, assertCodingPrivateProjection, type CodingPrivateProjectionEvidence } from './coding-private-projection-contracts.mts';
import { CORE_CODING_TENANT_ACCESS_CASE_ID } from './coding-cycle-core-contracts.mts';
import { assertCodingAuthoringAccess, CODING_SAME_TENANT_ACCESS_CASE_IDS, type CodingAuthoringAccessEvidence } from './coding-access-closure-contracts.mts';
import { CODING_TENANT_AUTHORING_OPERATIONS, assertCodingOtherTenant } from './coding-navigation-contracts.mts';
import { createCoreCodingDefinition, coreCodingSolution as coreSolution } from '../src/lib/grading-scenarios/adapters/code/fixtures.mjs';
import { openCoreCodingLab } from './coding-lab-browser-support.mjs';
import { assertNoHorizontalOverflow, assertSharedAuthCookie, classifyAppHttpFailure } from './learning-browser-e2e-support.mjs';
import type {
  LearnerHostCaseEvidence,
  LearnerHostCaseId,
  LearnerHostEnvironment,
  LearnerHostEvidence,
  LearnerHostVerifier,
} from './coding-learner-browser-contracts.mjs';

type Family = 'function' | 'standard-io';
interface Api {
  readonly baseUrl: string;
  readonly token?: string;
  readonly tenantId?: string;
}
interface Persona {
  readonly api: Api;
  readonly email: string;
  readonly password: string;
  readonly userId: string;
}
interface Lesson {
  readonly id: string;
  readonly slug: string;
  readonly family: Family;
  assessmentId: string;
  revisionId: string;
}
interface OwnedPage {
  readonly page: Page;
  readonly context: BrowserContext;
  readonly workers: Set<Worker>;
  readonly pending: readonly Promise<void>[];
  readonly privacy?: CodingLearnerPrivacyCollector;
}
interface HostReport extends LearnerHostEvidence {
  cases: LearnerHostCaseEvidence[];
  diagnostics: CodingDiagnosticEvidence[];
  navigation: CodingNavigationEvidence[];
  protectedDefinitions: { family: Family; ownerStatus: number; learnerStatus: number }[];
  academicMutationsDuringPractice: number;
  authoringMutationsDuringPractice: number;
  privateLeaks: number;
  consoleSnapshotFallbacks: number;
  activeRuntimeWorkers: number;
  errors: string[];
  cleanupErrors: string[];
  readonly commit: string;
  readonly hashes: Record<string, string>;
  readonly environment: LearnerHostEnvironment;
  readonly screenshots: string[];
  readonly runtimeWorkerUrls: string[];
  readonly memberships: { userId: string; canonicalEnrollmentId: string; hostEnrollmentId: string }[];
  readonly accountLifecycle: 'sign-up-only-no-account-deletion';
  ownedFixture: { courseId: string | null; lessonIds: string[] };
  passed: boolean;
}

const root = fileURLToPath(new URL('../../../', import.meta.url));
const sourcePath = '/home/user/main.cpp';

/** The activity host uses the authenticated course-progress membership. */
export function resolveLearnerHostMembership(progress: unknown, actor: { readonly courseId: string; readonly userId: string }): string {
  if (
    progress === null || typeof progress !== 'object' || Array.isArray(progress) ||
    !('courseId' in progress) || progress.courseId !== actor.courseId ||
    !('userId' in progress) || progress.userId !== actor.userId ||
    !('enrollmentId' in progress) || typeof progress.enrollmentId !== 'string' || !progress.enrollmentId.trim()
  ) throw new TypeError('The host progress membership must identify this learner and course.');
  return progress.enrollmentId;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function record(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new TypeError('The solving API response must be an object.');
  return value;
}
function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('The solving API response requires a nonempty identity.');
  return value;
}
function objects(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) throw new TypeError('The solving API response must be an array.');
  const entries: readonly unknown[] = value;
  return entries.map(record);
}
async function request(client: Api, path: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', body?: unknown): Promise<unknown> {
  const response = await fetch(`${client.baseUrl}${path}`, {
    method,
    redirect: 'error',
    signal: AbortSignal.timeout(30_000),
    headers: {
      ...(client.token ? { Authorization: `Bearer ${client.token}` } : {}),
      ...(client.tenantId ? { 'X-Tenant-Id': client.tenantId } : {}),
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new Error(`Solving proof API ${method} ${path}: HTTP ${response.status}.`);
  return response.status === 204 || response.headers.get('content-length') === '0' ? null : response.json();
}
async function member(environment: LearnerHostEnvironment, name: string): Promise<Persona> {
  const email = `cs-${name}@qgs.test`;
  const password = `Cs!1${randomUUID()}`;
  const anonymous = { baseUrl: environment.apiBaseUrl };
  await request(anonymous, '/v1/auth/sign-up', 'POST', { email, username: `cs-${name}`, password });
  const identity = record(await request(anonymous, '/v1/auth/sign-in', 'POST', { email, password }));
  return memberIdentity(environment, identity, email, password);
}
function memberIdentity(environment: LearnerHostEnvironment, identity: Record<string, unknown>, email: string, password: string): Persona {
  assert.ok(!identity.requiresMfa && !identity.requiresStepUp, 'The isolated Member needs an unsupported auth continuation.');
  const token = text(identity.accessToken);
  const encoded = token.split('.')[1];
  assert.ok(encoded, 'A real Member JWT is required.');
  const claims = record(JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')));
  const role = claims.role ?? claims.roles ?? claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
  const roles: readonly unknown[] = Array.isArray(role) ? role : [role];
  assert.ok(roles.includes('Member') && !roles.some((value) => typeof value === 'string' && /admin/i.test(value)), 'SystemAdmin cannot substitute a persona.');
  return { api: { baseUrl: environment.apiBaseUrl, token, tenantId: text(identity.tenantId) }, email, password, userId: text(identity.userId) };
}
async function renewMember(environment: LearnerHostEnvironment, persona: Persona): Promise<Persona> {
  const identity = record(await request({ baseUrl: environment.apiBaseUrl }, '/v1/auth/sign-in', 'POST', {
    email: persona.email, password: persona.password, tenantId: persona.api.tenantId,
  }));
  const renewed = memberIdentity(environment, identity, persona.email, persona.password);
  assert.equal(renewed.userId, persona.userId, 'The renewed API session belongs to another actor.');
  assert.equal(renewed.api.tenantId, persona.api.tenantId, 'The renewed API session belongs to another tenant.');
  return renewed;
}
function solution(family: Family, correct: boolean): string {
  return family === 'function'
    ? `int twice(int value) { return ${correct ? 'value * 2' : '0'}; }\n`
    : `#include <cstdio>\nint main() {\n  int value = 0;\n  if (std::scanf("%d", &value) != 1) return 1;\n  std::printf("%d\\n", ${correct ? 'value * 2' : '0'});\n  return 0;\n}\n`;
}
export function createLearnerHostDefinition(family: Family, secret: string): CodingAssignmentContent {
  function test(name: string, input: number, expected: number): Test {
    return family === 'function'
      ? {
          kind: 'functional',
          Id: randomUUID(),
          Name: name,
          Weight: 1,
          Function: { FunctionName: 'twice', Parameters: [{ Name: 'value', Type: 'integer' }], ReturnType: { Type: 'integer' } },
          Cases: [{ Id: randomUUID(), Inputs: [{ Type: 'integer', Content: input }], Expected: { Type: 'integer', Content: expected } }],
        }
      : { kind: 'standard', Id: randomUUID(), Name: name, Weight: 1, Stdin: `${input}\n`, Stdout: `${expected}\n`, ExitCode: 0 };
  }
  const fileId = randomUUID();
  return {
    Type: 'coding-assignment',
    Version: 1,
    ExerciseType: family,
    Problem: {
      Statement: family === 'function' ? 'Return twice the integer.' : 'Read an integer and print its double.',
      Examples: [{ Id: 'example', Input: '3', Output: '6', Explanation: 'Three doubled is six.' }],
      Constraints: ['The integer is between -100 and 100.'],
    },
    Environment: { Language: 'cpp', Runtime: 'wasi', Tools: 'clang', LibBundle: null, AllowStudentCreateFiles: false },
    Execution: {
      Limits: { TimeLimitMs: 5000, OutputLimitBytes: 1_048_576, MaxFileCount: 10 },
      EntryPoint: { Path: sourcePath, ...(family === 'function' ? { Symbol: 'twice' } : {}) },
      Toolchain: {
        Key: 'cpp-emception',
        Version: CODE_TOOLCHAIN_V3.artifactVersion,
        RuntimeAbi: CODE_TOOLCHAIN_V3.runtimeAbi,
        ArtifactDigest: `sha256:${CODE_TOOLCHAIN_V3.toolchainLockHash}`,
      },
    },
    Data: {
      Files: {
        [sourcePath]: { Id: fileId, Content: solution(family, false), Encoding: 'text', Visibility: 'Public', Modifiable: true },
        '/home/user/teacher-notes.txt': { Id: randomUUID(), Content: secret, Encoding: 'text', Visibility: 'Private', Modifiable: false },
      },
    },
    Tests: { Public: [test('Double three', 3, 6)], Private: [test(secret, -7, -14)] },
    ValidationSolutions: [
      { Id: randomUUID(), Name: secret, Role: 'reference', Files: [{ FileId: fileId, Path: sourcePath, Content: solution(family, true) }] },
    ],
    Grading: { MaxScore: 100 },
  };
}

function runtimeWorkers(owned: OwnedPage): Worker[] {
  return [...owned.workers].filter((worker) => /worker-entry|emception.*worker/i.test(worker.url()));
}
async function drained(owned: OwnedPage): Promise<void> {
  await expect.poll(() => runtimeWorkers(owned).length, { timeout: 30_000 }).toBe(0);
}
export async function closePage(owned: Pick<OwnedPage, 'privacy' | 'pending' | 'context' | 'workers'>): Promise<void> {
  try { await owned.privacy?.finish(); }
  finally {
    await owned.context.close();
    await expect.poll(() => owned.workers.size).toBe(0);
  }
}
async function openPage(
  browser: Browser,
  environment: LearnerHostEnvironment,
  persona: Persona,
  secret: string,
  report: Pick<HostReport, 'errors' | 'runtimeWorkerUrls' | 'privateLeaks'>,
  privacy: boolean,
  ownedPages: OwnedPage[],
): Promise<OwnedPage> {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const collector = privacy ? observeCodingLearnerPrivacy(page, secret, () => { report.privateLeaks++; }, message => report.errors.push(message)) : undefined;
  const owned: OwnedPage = { page, context, workers: new Set(), get pending() { return collector?.pending ?? []; }, privacy: collector };
  ownedPages.push(owned);
  await collector?.drain();
  page.setDefaultTimeout(60_000);
  page.setDefaultNavigationTimeout(180_000);
  page.on('pageerror', (error) => {
    console.error(`[coding-host-browser-error] ${new Date().toISOString()} observer=${privacy ? 'private-read' : 'review'}`);
    report.errors.push(`Browser ${error.name}: ${error.message}`);
  });
  page.on('worker', (worker) => {
    owned.workers.add(worker);
    if (/worker-entry|emception.*worker/i.test(worker.url())) report.runtimeWorkerUrls.push(worker.url());
    worker.on('close', () => owned.workers.delete(worker));
  });
  page.on('response', (response) => {
    const failure = classifyAppHttpFailure({
      origins: [environment.webBaseUrl, environment.apiBaseUrl],
      resourceType: response.request().resourceType(),
      status: response.status(),
      url: response.url(),
    });
    if (failure) report.errors.push(failure);
  });
  const csrfResponse = await context.request.get(`${environment.webBaseUrl}/api/auth/csrf`, { timeout: 180_000 });
  assert.ok(csrfResponse.ok(), 'The real browser CSRF route failed.');
  const csrf = record(await csrfResponse.json());
  const authenticated = await context.request.post(`${environment.webBaseUrl}/api/auth/signin/credentials`, {
    timeout: 180_000,
    data: { email: persona.email, password: persona.password, tenantId: persona.api.tenantId, csrfToken: text(csrf.csrfToken), redirect: false, redirectTo: '/learn' },
  });
  assert.ok(authenticated.ok(), `The real Member browser sign-in failed (HTTP ${authenticated.status()}).`);
  assertSharedAuthCookie(await context.cookies());
  const sessionResponse = await context.request.get(`${environment.webBaseUrl}/api/auth/session`);
  assert.ok(sessionResponse.ok(), 'The browser session could not be verified.');
  const session = record(await sessionResponse.json());
  assert.equal(record(session.user).id, persona.userId, 'The browser authenticated another actor.');
  assert.equal(session.tenantId, persona.api.tenantId, 'The browser authenticated another tenant.');
  return owned;
}
async function solver(owned: OwnedPage, url: string): Promise<Locator> {
  await owned.page.goto(url, { waitUntil: 'load' });
  return readySolver(owned);
}
export async function readySolver(owned: Pick<OwnedPage, 'page'>): Promise<Locator> {
  const started = Date.now();
  const deadline = started + 120_000;
  const remaining = () => Math.max(1, deadline - Date.now());
  const surface = owned.page.locator('[data-coding-mode="learner"]');
  // The lazy editor shares the existing workspace preparation budget.
  await expect(surface.getByRole('region', { name: 'Coding solving workspace' })).toBeVisible({ timeout: remaining() });
  await expect(surface.locator('.monaco-editor')).toBeAttached({ timeout: remaining() });
  await expect(surface.getByRole('button', { name: 'Run public tests', exact: true })).toBeEnabled({ timeout: remaining() });
  console.log(`[coding-host] editor-ready ${Date.now() - started}ms`);
  return surface;
}
async function view(surface: Locator, name: 'Problem' | 'Code' | 'Cases' | 'Results'): Promise<void> {
  await surface.getByRole('button', { name, exact: true }).click();
  await expect(surface.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
}
async function editSource(page: Page, surface: Locator, value: string): Promise<void> {
  await view(surface, 'Code');
  const editor = surface.locator('.monaco-editor');
  await editor.locator('.view-lines').click();
  await page.keyboard.press('ControlOrMeta+KeyA');
  await page.keyboard.insertText(value);
  await assertRenderedEditorSource(page, editor, value);
}
async function publicTests(surface: Locator, passed: boolean, count = 1): Promise<void> {
  const command = surface.getByRole('button', { name: 'Run public tests', exact: true });
  await command.click();
  await expect(surface.getByRole('button', { name: 'Stop', exact: true })).toBeEnabled();
  await expect(command).toBeEnabled({ timeout: 180_000 });
  const panel = surface.getByTestId('test-results-panel');
  await expect(panel.getByText(`${passed ? count : 0} passed`, { exact: true })).toBeVisible();
  await expect(panel.getByText(`${passed ? 0 : count} failed`, { exact: true })).toBeVisible();
}
async function runSelected(surface: Locator): Promise<void> {
  const available = surface.getByRole('button', { name: 'Run public tests', exact: true });
  await surface.getByRole('button', { name: 'Run selected case', exact: true }).click();
  await expect(available).toBeDisabled();
  await expect(available).toBeEnabled({ timeout: 180_000 });
}
async function personal(surface: Locator, family: Family, name: string): Promise<void> {
  await view(surface, 'Cases');
  await surface.getByRole('button', { name: 'Add personal case', exact: true }).click();
  await surface.getByLabel('Case name', { exact: true }).fill(name);
  await surface.getByLabel(family === 'function' ? 'value (integer)' : 'Standard input', { exact: true }).fill(family === 'function' ? '4' : '4\n');
}
async function academic(persona: Persona, enrollmentId: string, lesson: Lesson): Promise<unknown> {
  const submissions = objects(await request(persona.api, `/v1/assessments/my-submissions/${enrollmentId}`)).filter(
    (value) => value.assessmentId === lesson.assessmentId,
  );
  assert.equal(submissions.length, 1, 'Opening the exercise must supply one ordinary baseline attempt.');
  const runtime = record(await request(persona.api, `/v1/assessments/runtime-submissions/${text(submissions[0]?.id)}`));
  assert.equal(runtime.definitionRevisionId, lesson.revisionId, 'The learner must use the published frozen revision.');
  assert.equal(record(runtime.execution).submittedResponse, null, 'Practice must not submit a response.');
  return { submissions, runtime };
}
async function authoring(owner: Persona, courseId: string, lesson: Lesson): Promise<unknown> {
  return request(owner.api, `/v1/courses/${courseId}/content/${lesson.id}/authoring`);
}
async function layouts(owned: OwnedPage, surface: Locator, family: Family, directory: string, report: HostReport): Promise<void> {
  for (const width of [1440, 390, 320]) {
    await owned.page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    for (const name of ['Problem', 'Code', 'Cases', 'Results'] as const) {
      await view(surface, name);
      await assertCodingControlUnobscured(surface.getByRole('button', { name, exact: true }));
      await assertCodingControlUnobscured(surface.getByRole('button', { name: 'Run public tests', exact: true }));
      await assertNoHorizontalOverflow(owned.page, `Learner ${family} ${name} ${width}`);
      if (name === 'Code') await expect(surface.locator('.monaco-editor')).toBeVisible();
      const screenshot = `${family}-${name.toLowerCase()}-${width}.png`;
      await owned.page.screenshot({ path: resolve(directory, screenshot), fullPage: false });
      report.screenshots.push(screenshot);
    }
    if (width === 390) await checkCodingMobileNavigation(owned.page);
  }
  await owned.page.setViewportSize({ width: 1440, height: 1000 });
}

async function practiceFeedback(owned: OwnedPage, surface: Locator, family: Family, state: CodingDiagnosticEvidence['state'], directory: string, report: HostReport): Promise<void> {
  await view(surface, 'Results');
  const target = state === 'stale' ? surface.locator('.cs-practice-stale') : surface.locator(`.cs-practice-result[data-outcome="${state}"] h3`);
  await inCodingFeedbackThemes(owned.page, async theme => {
    const contrastRatio = await observeCodingTextContrast(target);
    assert.ok(contrastRatio >= 4.5, `${family} ${theme} ${state} diagnostic text is below 4.5:1.`);
    const screenshot = `${family}-feedback-${state}-${theme}.png`;
    await owned.page.screenshot({ path: resolve(directory, screenshot), fullPage: true });
    report.screenshots.push(screenshot);
    report.diagnostics.push({ family, theme, state, contrastRatio });
  });
}

export async function runLearnerHostProof(environment: LearnerHostEnvironment, verify: LearnerHostVerifier): Promise<LearnerHostEvidence> {
  const base = resolve(root, 'apps/web/test-results/coding-surface-refoundation');
  await mkdir(base, { recursive: true });
  const directory = await mkdtemp(resolve(base, 'host-solving-'));
  const hashes: Record<string, string> = {};
  for (const path of [
    'apps/web/next.config.ts',
    'apps/web/src/instrumentation.ts',
    'apps/web/src/lib/server/request-error-report.ts',
    'apps/web/scripts/coding-host-environment.mjs',
    'apps/web/scripts/coding-activity-browser-e2e.mjs',
    'apps/web/scripts/coding-authoring-browser-contracts.mts',
    'apps/web/scripts/coding-learner-browser-contracts.mts',
    'apps/web/scripts/coding-learner-browser-proof.mts',
    'apps/web/scripts/coding-feedback-contracts.mts',
    'apps/web/scripts/coding-feedback-browser-support.mts',
    'apps/web/scripts/coding-navigation-contracts.mts',
    'apps/web/scripts/coding-navigation-browser-support.mts',
    'apps/web/scripts/coding-response-privacy.mts',
    'apps/web/scripts/coding-private-browser-observation.mts',
    'apps/web/scripts/coding-console-snapshot.mts',
    'apps/web/scripts/coding-private-projection-contracts.mts',
    'packages/features/coding-surface/src/storage.ts',
    'packages/features/coding-surface/src/workspace.ts',
    'apps/web/node_modules/playwright/package.json',
    'apps/web/scripts/coding-route-observation.mjs',
    'apps/web/src/components/learning/course-learner-nav.tsx',
    'apps/web/src/components/learning/my-courses-list.tsx',
    'apps/web/src/i18n/routing.ts',
    'apps/web/src/lib/learning/course-route.ts',
    'packages/features/coding-surface/src/learner-solving.css',
    'packages/ui/src/styles/globals.css',
    'packages/features/coding-surface/src/coding-surface.tsx',
    'packages/features/coding-surface/src/coding-workbench.tsx',
    'packages/features/coding-surface/src/monaco-loading.ts',
    'packages/features/coding-surface/src/types.ts',
    'packages/features/coding-surface/package.json',
    'packages/features/coding-surface/src/practice-runner.ts',
    'packages/features/coding-surface/src/workbench-session.ts',
    'packages/features/coding-surface/src/solving-layout.tsx',
    'apps/web/src/components/learning/coding-activity-client.tsx',
    'apps/web/src/components/learning/learning-shell.tsx',
    'apps/web/src/components/learning/public-test-estimate-banner.tsx',
    'apps/web/src/lib/coding-assignment/client.ts',
    'apps/web/src/app/[locale]/(authoring)/workspace/learning/courses/[course]/content/[contentSlug]/page.tsx',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Controllers/ProgramContentController.cs',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.API.dll',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Courses.dll',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.CodeAdapter.dll',
    'apps/web/public/emception/manifest.json',
  ])
    hashes[path] = createHash('sha256')
      .update(await readFile(resolve(root, path)))
      .digest('hex');
  const report: HostReport = {
    kind: 'actual-host-coding-solving',
    nextHost: true,
    realApi: true,
    authentication: 'real-browser-credentials-route',
    personas: ['non-admin-course-owner', 'enrolled-member', 'independent-enrolled-member'],
    officialGrading: false,
    cases: [],
    diagnostics: [],
    navigation: [],
    academicMutationsDuringPractice: 0,
    authoringMutationsDuringPractice: 0,
    privateLeaks: 0,
    consoleSnapshotFallbacks: 0,
    activeRuntimeWorkers: 0,
    errors: [],
    cleanupErrors: [],
    screenshots: [],
    runtimeWorkerUrls: [],
    memberships: [],
    protectedDefinitions: [],
    hashes,
    environment,
    commit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
    accountLifecycle: 'sign-up-only-no-account-deletion',
    ownedFixture: { courseId: null, lessonIds: [] },
    passed: false,
  };
  const persist = () => writeFile(resolve(directory, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  const passed = (id: LearnerHostCaseId) => {
    report.cases.push({ id, passed: true });
    console.log(`[coding-solving-host] ${id}`);
  };
  let browser: Browser | undefined;
  let owner: Persona | undefined;
  let courseId: string | undefined;
  let publishedCourse = false;
  const lessons: Lesson[] = [];
  const pages: OwnedPage[] = [];
  const nonce = randomUUID().slice(0, 8);
  const secret = `teacher-only-${randomUUID()}`;
  try {
    await verifyCodingCycleToolchain(resolve(root, 'apps/web/public/emception/manifest.json'));
    for (const url of [`${environment.apiBaseUrl}/health`, `${environment.webBaseUrl}/api/auth/session`]) {
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      assert.ok(response.ok, 'The real local API/web stack is not healthy.');
    }
    owner = await member(environment, `${nonce}-owner`);
    const learner = await member(environment, `${nonce}-a`);
    const independent = await member(environment, `${nonce}-b`);
    assert.ok(
      owner.api.tenantId === learner.api.tenantId && learner.api.tenantId === independent.api.tenantId,
      'Fixture personas must share their actual request tenant.',
    );
    const course = record(await request(owner.api, '/v1/courses', 'POST', { title: `Coding solving proof ${nonce}`, slug: `cs-${nonce}` }));
    courseId = text(course.id);
    assert.equal(course.creatorId, owner.userId);
    const slug = text(course.slug);
    for (const family of ['standard-io', 'function'] as const) {
      const content = record(
        await request(owner.api, `/v1/courses/${courseId}/content`, 'POST', {
          programId: courseId,
          title: `Double ${family}`,
          slug: family,
          type: 'Code',
          visibility: 'Public',
          isRequired: true,
        }),
      );
      const lesson: Lesson = { id: text(content.id), slug: text(content.slug), family, assessmentId: '', revisionId: '' };
      lessons.push(lesson);
      const path = `/v1/courses/${courseId}/content/${lesson.id}/authoring`;
      const initial = record(await request(owner.api, path));
      const saved = record(
        await request(owner.api, path, 'PUT', {
          revision: initial.revision,
          payload: { ...record(initial.payload), jsonBody: createLearnerHostDefinition(family, secret) },
        }),
      );
      const published = record(await request(owner.api, `${path}/publish`, 'POST', { revision: saved.revision }));
      const contentVersion = record(published.publishedContent);
      assert.equal(contentVersion.id, lesson.id, 'Publication returned another lesson.');
      assert.equal(record(published.draft).basePublishedVersion, contentVersion.version, 'Publication did not rebase to the actual content version.');
      const assessments = objects(await request(owner.api, `/v1/assessments/course/${courseId}`));
      lesson.assessmentId = text(assessments.find((value) => value.contentId === lesson.id)?.id);
      const state = record(await request(owner.api, `/v1/assessments/${lesson.assessmentId}/authoring-state`));
      assert.equal(state.publishedMatchesDraft, true, 'The current authoring workflow did not publish its assessment candidate.');
      lesson.revisionId = text(record(state.published).revisionId);
    }
    for (const action of ['submit', 'approve', 'publish']) await request(owner.api, `/v1/courses/${courseId}:${action}`, 'POST');
    publishedCourse = true;
    const enrollments = new Map<string, string>();
    for (const persona of [learner, independent]) {
      await request(owner.api, `/v1/courses/${courseId}/users/${persona.userId}`, 'POST');
      const enrollment = record(await request(persona.api, '/api/learning/enrollments', 'POST', { courseId, userId: persona.userId, cohortId: null }));
      assert.equal(enrollment.courseId, courseId);
      assert.equal(enrollment.userId, persona.userId);
      const progress = await request(persona.api, `/v1/courses/${courseId}/me/progress`);
      const hostEnrollmentId = resolveLearnerHostMembership(progress, { courseId, userId: persona.userId });
      report.memberships.push({ userId: persona.userId, canonicalEnrollmentId: text(enrollment.id), hostEnrollmentId });
      enrollments.set(persona.userId, hostEnrollmentId);
    }
    browser = await chromium.launch({ headless: true, executablePath: process.env.CODING_CYCLE_CHROMIUM_EXECUTABLE });
    const teacher = await openPage(browser, environment, owner, secret, report, false, pages);
    for (const lesson of lessons) {
      const fullPath: string = `/v1/courses/${courseId}/content/${lesson.id}/coding-assignment/full`;
      const definition = record(await request(owner.api, fullPath));
      assert.equal(definition.type, 'coding-assignment');
      assert.equal(record(definition.grading).maxScore, 100, 'The published grading configuration must be preserved.');
      assert.equal(objects(record(definition.tests).private).length, 1, 'The owner must receive the full definition.');
      const denied: Response = await fetch(`${learner.api.baseUrl}${fullPath}`, {
        headers: { Authorization: `Bearer ${text(learner.api.token)}`, 'X-Tenant-Id': text(learner.api.tenantId) },
        redirect: 'error',
        signal: AbortSignal.timeout(30_000),
      });
      await denied.body?.cancel();
      assert.equal(denied.status, 403, 'Enrollment must not expose the full authoring definition.');
      report.protectedDefinitions.push({ family: lesson.family, ownerStatus: 200, learnerStatus: denied.status });
      const before = await authoring(owner, courseId, lesson);
      const beforeSubmissions = await request(owner.api, `/v1/assessments/${lesson.assessmentId}/submissions`);
      await teacher.page.goto(`${environment.webBaseUrl}/workspace/learning/courses/${slug}/content/${lesson.slug}`, { waitUntil: 'load' });
      await teacher.page.getByRole('tab', { name: 'Validate exercise', exact: true }).click();
      await teacher.page.getByRole('button', { name: 'Learner preview', exact: true }).click();
      const surface = teacher.page.getByRole('region', { name: 'Learner preview workspace' }).locator('[data-coding-mode="learner"]');
      await expect(surface.getByRole('region', { name: 'Coding solving workspace' })).toBeVisible();
      assert.ok(!(await surface.innerText()).includes(secret));
      await expect(surface.getByRole('button', { name: 'Submit solution', exact: true })).toHaveCount(0);
      await personal(surface, lesson.family, 'Teacher scratch only');
      await runSelected(surface);
      await expect(surface.getByText('Output observed', { exact: true })).toBeVisible();
      await expect(surface.getByRole('region', { name: lesson.family === 'function' ? 'Return value' : 'stdout', exact: true }).locator('pre')).toHaveText(
        lesson.family === 'function' ? '0' : '0\n',
      );
      await drained(teacher);
      await teacher.page.getByRole('button', { name: 'Back to authoring', exact: true }).click();
      if (!isDeepStrictEqual(before, await authoring(owner, courseId, lesson))) report.authoringMutationsDuringPractice++;
      if (!isDeepStrictEqual(beforeSubmissions, await request(owner.api, `/v1/assessments/${lesson.assessmentId}/submissions`)))
        report.academicMutationsDuringPractice++;
    }
    passed('UX05-A3-preview-isolation');
    await closePage(teacher);
    const student = await openPage(browser, environment, learner, secret, report, true, pages);
    const enrollmentId = text(enrollments.get(learner.userId));
    for (const lesson of lessons) {
      for (const locale of CODING_NAVIGATION_LOCALES) {
        report.navigation.push(await learnerCodingNavigation(student.page, { origin: environment.webBaseUrl, courseSlug: slug,
          assessmentId: lesson.assessmentId, family: lesson.family, locale }));
        const screenshot = `${lesson.family}-navigation-${locale}.png`;
        await student.page.screenshot({ path: resolve(directory, screenshot), fullPage: false });
        report.screenshots.push(screenshot);
      }
      const surface = await readySolver(student);
      await expect(surface.getByRole('heading', { name: 'Problem', exact: true })).toBeVisible();
      const before = await academic(learner, enrollmentId, lesson);
      const original = await authoring(owner, courseId, lesson);
      await publicTests(surface, false);
      await drained(student);
      await editSource(student.page, surface, solution(lesson.family, true));
      await view(surface, 'Results');
      await expect(surface.getByText('Outdated result. Code or exercise settings changed.', { exact: true })).toBeVisible();
      await publicTests(surface, true);
      await drained(student);
      await personal(surface, lesson.family, 'Learner scratch only');
      await runSelected(surface);
      await expect(surface.getByText('Output observed', { exact: true })).toBeVisible();
      await expect(surface.getByRole('region', { name: lesson.family === 'function' ? 'Return value' : 'stdout', exact: true }).locator('pre')).toHaveText(
        lesson.family === 'function' ? '8' : '8\n',
      );
      await drained(student);
      await view(surface, 'Cases');
      if (lesson.family === 'function') {
        await surface.getByLabel('value (integer)', { exact: true }).fill('-');
        const workerCount = student.workers.size;
        await surface.getByRole('button', { name: 'Run selected case', exact: true }).click();
        await expect(surface.getByText('Enter a complete 32-bit integer.', { exact: true }).first()).toBeVisible();
        assert.equal(student.workers.size, workerCount, 'Incomplete input started a worker.');
        await view(surface, 'Cases');
        await expect(surface.getByLabel('value (integer)', { exact: true })).toHaveValue('-');
        await surface.getByLabel('value (integer)', { exact: true }).fill('4');
        await surface.getByLabel('Compare return value', { exact: true }).check();
        await surface.getByLabel('Expected result (integer)', { exact: true }).fill('8');
      } else {
        await surface.getByLabel('Compare stdout', { exact: true }).check();
        await surface.getByLabel('Expected stdout', { exact: true }).fill('8\n');
      }
      await runSelected(surface);
      await expect(surface.getByText('Matches expectation', { exact: true })).toBeVisible();
      await drained(student);
      await practiceFeedback(student, surface, lesson.family, 'passed', directory, report);
      await editSource(student.page, surface, `${solution(lesson.family, true)}\n`);
      await practiceFeedback(student, surface, lesson.family, 'stale', directory, report);
      await editSource(student.page, surface, solution(lesson.family, true));
      await view(surface, 'Cases');
      await surface.getByLabel(lesson.family === 'function' ? 'Expected result (integer)' : 'Expected stdout', { exact: true })
        .fill(lesson.family === 'function' ? '999' : '999\n');
      await runSelected(surface);
      await expect(surface.getByText('Does not match expectation', { exact: true })).toBeVisible();
      await drained(student);
      await practiceFeedback(student, surface, lesson.family, 'failed', directory, report);
      await layouts(student, surface, lesson.family, directory, report);
      await view(surface, 'Cases');
      await surface.getByRole('button', { name: 'Run selected case', exact: true }).click();
      await expect(surface.getByRole('button', { name: 'Stop', exact: true })).toBeEnabled();
      await surface.getByRole('button', { name: 'Stop', exact: true }).click();
      await expect(surface.getByText('Run cancelled.', { exact: true })).toBeVisible();
      await drained(student);
      if (!isDeepStrictEqual(before, await academic(learner, enrollmentId, lesson))) report.academicMutationsDuringPractice++;
      if (!isDeepStrictEqual(original, await authoring(owner, courseId, lesson))) report.authoringMutationsDuringPractice++;
      passed(lesson.family === 'function' ? 'UX05-A3-function-solve' : 'UX05-A3-standard-io-solve');
      await persist();
    }
    passed('UX05-A3-stale-cancel');
    passed('UX05-A3-scratch-isolation');
    passed('UX05-A3-layouts');
    await closePage(student);
    const other = await openPage(browser, environment, independent, secret, report, true, pages);
    for (const lesson of [...lessons].reverse()) {
      const surface = await solver(other, `${environment.webBaseUrl}/learn/courses/${slug}/activities/assessment-${lesson.assessmentId}`);
      await view(surface, 'Cases');
      await surface.getByRole('tab', { name: 'My cases', exact: true }).click();
      await expect(surface.getByText('Learner scratch only', { exact: true })).toHaveCount(0);
      await expect(surface.getByText('Teacher scratch only', { exact: true })).toHaveCount(0);
      await academic(independent, text(enrollments.get(independent.userId)), lesson);
      await view(surface, 'Code');
      await assertRenderedEditorSource(other.page, surface.locator('.monaco-editor'), solution(lesson.family, false));
      await drained(other);
    }
    passed('UX05-A3-context-isolation');
    await closePage(other);
    assert.ok(report.runtimeWorkerUrls.length > 0, 'The actual runtime worker was never observed.');
    for (const owned of pages) await owned.privacy?.drain();
    report.activeRuntimeWorkers = pages.reduce((sum, owned) => sum + runtimeWorkers(owned).length, 0);
    report.consoleSnapshotFallbacks = pages.reduce((sum, owned) => sum + (owned.privacy?.snapshotInstallFailures ?? 0), 0);
    passed('UX05-A3-runtime-cleanup');
  } catch (error: unknown) {
    report.errors.push(error instanceof Error ? error.message : 'Actual host solving failed.');
    await persist();
    const active = pages.findLast((owned) => !owned.page.isClosed());
    if (active) {
      try {
        await active.page.screenshot({ path: resolve(directory, 'failure.png'), fullPage: true });
        report.screenshots.push('failure.png');
      } catch {
        report.errors.push('Solving failure screenshot could not be captured.');
      }
    }
  } finally {
    for (const owned of pages) {
      try { await closePage(owned); }
      catch { report.cleanupErrors.push('The solving privacy observation did not drain before teardown.'); }
    }
    await persist();
    report.ownedFixture = { courseId: courseId ?? null, lessonIds: lessons.map((lesson) => lesson.id) };
    try {
      await browser?.close();
    } catch {
      report.cleanupErrors.push('The owned solving browser failed to close.');
    }
    report.activeRuntimeWorkers = pages.reduce((sum, owned) => sum + runtimeWorkers(owned).length, 0);
    if (owner && courseId) {
      for (const lesson of [...lessons].reverse()) {
        try {
          if (lesson.revisionId) {
            const current = record(await request(owner.api, `/v1/assessments/${lesson.assessmentId}/authoring-state`));
            assert.equal(record(current.published).revisionId, lesson.revisionId, 'Cleanup cannot unpublish another revision.');
            await request(owner.api, `/v1/assessments/${lesson.assessmentId}/revisions/unpublish`, 'POST', {
              expectedRevisionId: lesson.revisionId,
              expectedAssessmentVersion: current.assessmentVersion,
              idempotencyKey: `cs-cleanup-${nonce}-${lesson.family}`,
            });
          }
          await request(owner.api, `/v1/courses/${courseId}/content/${lesson.id}`, 'DELETE');
        } catch (error: unknown) {
          report.cleanupErrors.push(error instanceof Error ? error.message : 'Owned lesson cleanup failed.');
        }
      }
      try {
        if (publishedCourse) await request(owner.api, `/v1/courses/${courseId}:unpublish`, 'POST');
        await request(owner.api, `/v1/courses/${courseId}`, 'DELETE');
      } catch (error: unknown) {
        report.cleanupErrors.push(error instanceof Error ? error.message : 'Owned course cleanup failed.');
      }
    }
    try {
      verify(report);
      report.passed = true;
    } catch (error: unknown) {
      report.errors.push(error instanceof Error ? error.message : 'The actual solving gate failed.');
    }
    await persist();
    console.log(`[coding-solving-host] ${report.passed ? 'passed' : 'failed'}: ${resolve(directory, 'report.json')}`);
  }
  return report;
}

export { createCoreCodingDefinition };

interface CoreHostReport extends CoreCodingEvidence {
  cases: { id: CoreCodingEvidence['cases'][number]['id']; passed: boolean }[];
  flows: CoreCodingFlowEvidence[];
  technicalFlows: CoreCodingTechnicalFlowEvidence[];
  submissionNegatives: CoreCodingSubmissionNegativeEvidence[];
  workerNegatives: CoreCodingWorkerNegativeEvidence[];
  timeoutNegatives: CoreCodingTimeoutNegativeEvidence[];
  cancellationNegatives: CoreCodingCancellationNegativeEvidence[];
  reviewFeedback: CodingReviewFeedbackEvidence[];
  resultRecovery: CodingResultRecoveryEvidence[];
  basicGradebook: CodingBasicGradebookEvidence[];
  privateProjection: CodingPrivateProjectionEvidence[];
  navigation: CodingNavigationEvidence[];
  access: CodingAccessEvidence[];
  reviewerThemes: CodingReviewerThemeEvidence[];
  reviewerSelection: CodingReviewerSelectionEvidence[];
  reviewerViewport: CodingReviewerViewportEvidence[];
  reviewerLocal: CodingReviewerLocalEvidence[];
  reviewerStale: CodingReviewerStaleEvidence[];
  reviewerConcurrent: CodingReviewerConcurrentEvidence[];
  staffReview: CodingStaffReviewEvidence[];
  staffRevocation: CodingStaffRevocationEvidence[];
  accessUi: CodingAccessUiEvidence[];
  inactiveEnrollment: CodingInactiveEnrollmentEvidence[];
  authoringAccess: CodingAuthoringAccessEvidence[];
  accessAfterRelease: CodingAccessEvidence[];
  accessUiAfterRelease: CodingAccessUiEvidence[];
  inactiveAfterRelease: CodingInactiveEnrollmentEvidence[];
  otherTenant: CodingOtherTenantEvidence[];
  otherTenantArchived: boolean;
  apiSessionObservations: { family: Family; retainedStatus: number; retainedTokenUnexpired: boolean; renewedStatus: number; sameActorAndTenant: boolean }[];
  privateLeaks: number;
  consoleSnapshotFallbacks: number;
  activeRuntimeWorkers: number;
  errors: string[];
  cleanupErrors: string[];
  readonly commit: string;
  readonly environment: LearnerHostEnvironment;
  readonly hashes: Record<string, string>;
  readonly runtimeWorkerUrls: string[];
  readonly screenshots: string[];
  readonly accountLifecycle: 'sign-up-only-no-account-deletion';
  ownedFixture: { courseId: string | null; assessmentGroupId: string | null; lessonIds: string[] };
  passed: boolean;
}

interface SubmittedCoreFlow {
  readonly persona: Persona;
  readonly lesson: Lesson;
  readonly answer: CoreCodingAnswer;
  readonly submissionId: string;
  readonly revisionId: string;
  readonly dispatches: { response: CodeSubmissionEnvelope; key: string }[];
  readonly localDraftIgnored: boolean;
  readonly snapshotMatches: boolean;
}

export async function navigateCodingGradebook(
  owned: { readonly page: Page; readonly privacy?: Pick<CodingLearnerPrivacyCollector, 'drain'> }, destination: string, refreshed: boolean,
): Promise<void> {
  assert.ok(owned.privacy, 'Basic gradebook navigation requires a response privacy observer.');
  await owned.privacy.drain();
  if (refreshed) {
    assert.equal(new URL(owned.page.url()).href, new URL(destination).href,
      'Gradebook refresh must retain the already observed course page.');
    await owned.page.reload({ waitUntil: 'load' });
  } else await owned.page.goto(destination, { waitUntil: 'load' });
  await owned.privacy.drain();
}

export function codingGradebookTotal(page: Page): Locator {
  return page.getByRole('main').locator('[data-slot="card"]').filter({
    visible: true, has: page.getByText('Current score', { exact: true }),
  });
}

async function observeBasicCodingGradebook(owned: OwnedPage, input: {
  environment: LearnerHostEnvironment; owner: Persona; flow: SubmittedCoreFlow;
  courseId: string; slug: string; groupId: string; membershipId: string;
  canonicalEnrollmentId: string; stage: CodingBasicGradebookEvidence['stage'];
  feedback: string; practiceProjectionUnchanged: boolean;
}, capture: (page: Page, name: string) => Promise<void>): Promise<CodingBasicGradebookEvidence> {
  const { flow, courseId, stage } = input;
  assert.ok(flow.answer === 'correct' || flow.answer === 'incorrect');
  const expected = flow.answer === 'correct' ? 10_000 : 0;
  const withheld = stage === 'withheld';
  const learner = await renewMember(input.environment, flow.persona);
  const path = `/v1/assessments/course/${courseId}/gradebook/`;
  const ownerProjection = record(await request(input.owner.api, `${path}${input.membershipId}`));
  const canonical = record(await request(input.owner.api, `${path}${input.canonicalEnrollmentId}`));
  const projection = record(await request(learner.api, `${path}${input.membershipId}`));
  const workspace = record(await request(learner.api, `/v1/learning/courses/${courseId}/workspace`));
  const runtime = record(await request(learner.api, `/v1/assessments/runtime-submissions/${flow.submissionId}`));
  const ownerRuntime = record(await request(input.owner.api, `/v1/assessments/runtime-submissions/${flow.submissionId}`));
  const execution = record(runtime.execution);
  const ownerExecution = record(ownerRuntime.execution);
  const ownerResult = record(ownerExecution.instructorVisibleResult);
  const contributions = (value: Record<string, unknown>) => objects(value.groups).flatMap(group => objects(group.assessments));
  const ownerRows = contributions(ownerProjection);
  console.log(`[coding-basic-gradebook] ${flow.lesson.family} ${flow.answer} ${stage} host=${ownerRows.length} canonical=${contributions(canonical).length}`);
  for (const [value, enrollmentId] of [[ownerProjection, input.membershipId], [canonical, input.canonicalEnrollmentId], [projection, input.membershipId]] as const) {
    assert.equal(value.courseId, courseId);
    assert.equal(value.enrollmentId, enrollmentId);
  }
  assert.ok(isDeepStrictEqual(canonical.groups, ownerProjection.groups),
    'Basic gradebook canonical enrollment does not resolve the captured contribution.');
  const ownedRows = ownerRows.filter(row => row.assessmentId === flow.lesson.assessmentId);
  assert.equal(ownedRows.length, 1, 'Basic gradebook must contain the actual finalized assessment, even for a zero.');
  assert.equal(ownedRows[0]?.submissionId, flow.submissionId);
  assert.equal(ownedRows[0]?.gradeRoundId, ownerExecution.activeRoundId);
  assert.equal(coreScore(ownedRows[0]?.effectiveScore), expected);
  assert.equal(coreScore(ownedRows[0]?.capturedMaxScore), 10_000);
  const group = objects(ownerProjection.groups);
  assert.equal(group.length, 1);
  assert.equal(group[0]?.assessmentGroupId, input.groupId);
  assert.equal(group[0]?.weightPercent, 10_000);
  assert.equal(runtime.submissionId, flow.submissionId);
  assert.equal(runtime.definitionRevisionId, flow.revisionId);
  assert.equal(execution.activeRoundId, ownerExecution.activeRoundId);
  const visibleRows = contributions(projection);
  const row = visibleRows.find(value => value.assessmentId === flow.lesson.assessmentId);
  const workspaceSubmissions = objects(workspace.submissions).filter(value => value.submissionId === flow.submissionId);
  assert.equal(workspaceSubmissions.length, 1);
  assert.equal(workspaceSubmissions[0]?.assessmentId, flow.lesson.assessmentId);
  const workspaceSubmission = record(workspaceSubmissions[0]);
  assert.equal(workspaceSubmission.enrollmentId, input.membershipId);
  const assessment = objects(workspace.assessments).find(value => value.assessmentId === flow.lesson.assessmentId);
  assert.ok(assessment);
  assert.equal(assessment.groupId, input.groupId);
  assert.equal(assessment.contentId, flow.lesson.id);
  const result = execution.learnerVisibleResult === null ? null : record(execution.learnerVisibleResult);
  assert.equal(workspaceSubmission.score, withheld ? null : expected);
  assert.equal(projection.coursePercentUnits, withheld ? null : expected);
  assert.equal(record(workspace.course).finalGrade, withheld ? null : expected);
  if (withheld) {
    assert.equal(projection.learnerVisible, false);
    assert.equal(projection.hasWithheldContribution, true);
    assert.equal(visibleRows.length, 0);
    assert.equal(workspaceSubmission.feedback, null);
    assert.equal(result, null);
  } else {
    assert.equal(projection.learnerVisible, true);
    assert.equal(projection.hasWithheldContribution, false);
    assert.ok(row && result);
    assert.equal(row.submissionId, flow.submissionId);
    assert.equal(row.gradeRoundId, ownerExecution.activeRoundId);
    assert.equal(row.released, true);
    assert.equal(coreScore(row.effectiveScore), expected);
    assert.equal(coreScore(row.capturedMaxScore), 10_000);
    assert.equal(coreScore(result.score), expected);
    assert.equal(coreScore(result.maxScore), 10_000);
    assert.equal(workspaceSubmission.feedback, input.feedback);
    assert.equal(result.feedback, input.feedback);
    assert.equal(visibleRows.length, ownerRows.length);
  }
  let academicWrites = 0;
  const origins = [new URL(input.environment.webBaseUrl).origin, new URL(input.environment.apiBaseUrl).origin];
  const observeRequest = (request: import('playwright/test').Request) => {
    if (origins.includes(new URL(request.url()).origin) && !['GET', 'HEAD', 'OPTIONS'].includes(request.method())) academicWrites++;
  };
  owned.page.on('request', observeRequest);
  try {
    await navigateCodingGradebook(owned, `${input.environment.webBaseUrl}/learn/courses/${input.slug}/grades`, stage === 'refreshed');
    await expect(owned.page.getByRole('heading', { name: 'Grades and feedback', exact: true })).toBeVisible();
    const article = owned.page.locator('article').filter({ has: owned.page.getByRole('heading', { name: text(assessment.title), exact: true }) });
    await expect(article).toHaveCount(1);
    const weighted = owned.page.getByRole('region', { name: 'Weighted grade groups' });
    const total = codingGradebookTotal(owned.page);
    await expect(total).toHaveCount(1);
    if (withheld) {
      await expect(article).toContainText('Graded, awaiting release');
      await expect(owned.page.getByText(input.feedback, { exact: true })).toHaveCount(0);
      await expect(weighted).toContainText('Awaiting release');
      await expect(total.locator('[data-slot="card-content"]')).toHaveText('Awaiting release');
    } else {
      await expect(article).toContainText(`${expected / 100} / 100`);
      await expect(article.getByText(input.feedback, { exact: true })).toBeVisible();
      await expect(total.locator('[data-slot="card-content"]')).toHaveText(`${expected / 100}%`);
      await expect(weighted).toContainText(`${expected / 100} points contributed`);
    }
    await capture(owned.page, `${flow.lesson.family}-${flow.answer}-gradebook-${stage}`);
    assert.equal(academicWrites, 0, 'Reading the basic gradebook must not send mutating browser requests.');
    assert.ok(isDeepStrictEqual(await request(input.owner.api, `${path}${input.membershipId}`), ownerProjection), 'Basic gradebook reading changed academic contributions.');
    assert.ok(isDeepStrictEqual(await request(input.owner.api, `/v1/assessments/runtime-submissions/${flow.submissionId}`), ownerRuntime), 'Basic gradebook reading changed the canonical runtime.');
    return {
      family: flow.lesson.family, answer: flow.answer, stage,
      instructorScoreUnits: coreScore(ownerResult.score), instructorMaxScoreUnits: coreScore(ownerResult.maxScore),
      runtimeScoreUnits: result === null ? null : coreScore(result.score), runtimeMaxScoreUnits: result === null ? null : coreScore(result.maxScore),
      projectionScoreUnits: row ? coreScore(row.effectiveScore) : null, projectionMaxScoreUnits: row ? coreScore(row.capturedMaxScore) : null,
      workspaceScoreUnits: workspaceSubmission.score === null ? null : coreScore(workspaceSubmission.score),
      coursePercentUnits: projection.coursePercentUnits === null ? null : coreScore(projection.coursePercentUnits),
      workspaceCoursePercentUnits: record(workspace.course).finalGrade === null ? null : coreScore(record(workspace.course).finalGrade),
      contributionCount: visibleRows.length, memberSessionVerified: true, enrollmentIdentityMatched: true, contributionIdentityMatched: true,
      feedbackMatched: true, uiScoreMatched: true, uiTotalMatched: true,
      practiceProjectionUnchanged: input.practiceProjectionUnchanged, academicWrites,
    };
  } finally { owned.page.off('request', observeRequest); }
}

async function observeStaffReviewAccess(
  persona: Persona, owner: Persona, courseId: string, flow: SubmittedCoreFlow,
  alternate: SubmittedCoreFlow, beforeReview: Record<string, unknown>,
) {
  assert.equal(flow.answer, 'compile-error');
  assert.notEqual(persona.userId, owner.userId);
  assert.notEqual(persona.userId, flow.persona.userId);
  assert.equal(persona.api.tenantId, owner.api.tenantId);
  const encoded = text(persona.api.token).split('.')[1];
  assert.ok(encoded);
  const claims = record(JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')));
  const role = claims.role ?? claims.roles ?? claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
  const roles: readonly unknown[] = Array.isArray(role) ? role : [role];
  assert.ok(roles.includes('Member') && !roles.some(value => typeof value === 'string' && /admin|owner/i.test(value)));
  const course = `/v1/courses/${courseId}`;
  const capabilities = record(await request(persona.api, `${course}/access/capabilities`));
  assert.equal(capabilities.courseId, courseId);
  for (const key of ['courseExists', 'isTenantMember', 'canReviewAsStaff']) assert.equal(capabilities[key], true);
  for (const key of ['isOwner', 'hasActiveEnrollment', 'canLearn', 'canEdit', 'canPublish']) assert.equal(capabilities[key], false);
  const content = `${course}/content/${flow.lesson.id}`;
  const queuePath = `/v1/assessments/${flow.lesson.assessmentId}/grading-queue`;
  const path = `/v1/assessments/runtime-submissions/${flow.submissionId}`;
  const otherPath = `/v1/assessments/runtime-submissions/${alternate.submissionId}`;
  const authoring = record(await request(owner.api, `${content}/authoring`));
  const queue = record(await request(owner.api, queuePath));
  const other = await request(owner.api, otherPath);
  const otherItems = objects(queue.items).filter(item => item.submissionId !== flow.submissionId);
  assert.equal(otherItems.length, 3, 'Staff review must retain the three independent learner queue entries.');
  async function status(route: string, expected: number, method: 'GET' | 'PUT' | 'POST' = 'GET', body?: unknown): Promise<unknown> {
    const response = await fetch(`${persona.api.baseUrl}${route}`, { method, redirect: 'error', signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${text(persona.api.token)}`, 'X-Tenant-Id': text(persona.api.tenantId),
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    assert.equal(response.status, expected, 'Review-only staff received an unexpected API authorization decision.');
    if (expected === 200) return response.json();
    await response.arrayBuffer();
    return null;
  }
  assert.deepEqual(await status(queuePath, 200), queue);
  assert.deepEqual(await status(path, 200), beforeReview);
  await status(`${content}/coding-assignment/full`, 403);
  await status(`${content}/authoring`, 403, 'PUT', { revision: authoring.revision, payload: authoring.payload });
  await status(`${content}/authoring/publish`, 403, 'POST', { revision: authoring.revision });
  assert.deepEqual(await request(owner.api, path), beforeReview, 'Staff authorization probes changed the pending submission.');
  assert.deepEqual(await request(owner.api, queuePath), queue, 'Staff authorization probes changed the grading queue.');
  async function assertIndependentWork(): Promise<void> {
    assert.deepEqual(await request(owner.api, `${content}/authoring`), authoring, 'Staff review changed the authoring draft.');
    assert.deepEqual(await request(owner.api, otherPath), other, 'Staff review changed an independent submission.');
    const current = record(await request(owner.api, queuePath));
    assert.deepEqual(objects(current.items).filter(item => item.submissionId !== flow.submissionId), otherItems,
      'Staff review changed another learner queue entry.');
  }
  await assertIndependentWork();
  return { persona, assertIndependentWork, evidence: {
    family: flow.lesson.family, answer: 'compile-error' as const, role: 'Member' as const,
    independentActor: true, sameTenant: true, reviewOnly: true,
    queueStatus: 200, frozenRuntimeStatus: 200, liveDefinitionStatus: 403, editStatus: 403, publishStatus: 403,
  } };
}

export async function probeCodingReviewApiSessions<Session>(
  retained: Session, renew: () => Promise<Session>,
  probe: (kind: 'old-token' | 'fresh-session', session: Session) => Promise<void>,
): Promise<void> {
  await probe('old-token', retained);
  await probe('fresh-session', await renew());
}

async function observeRevokedStaffAccess(
  browser: Browser, environment: LearnerHostEnvironment, lab: Pick<Awaited<ReturnType<typeof openCoreCodingLab>>, 'setStaffReviewAccess'>,
  teacher: OwnedPage, staff: Persona, owner: Persona, flow: SubmittedCoreFlow, alternate: SubmittedCoreFlow,
  courseId: string, slug: string, secret: string, report: CoreHostReport, pages: OwnedPage[],
  capture: (page: Page, name: string) => Promise<void>,
): Promise<CodingStaffRevocationEvidence> {
  const course = `/v1/courses/${courseId}`;
  const runtime = `/v1/assessments/runtime-submissions/${flow.submissionId}`;
  const queue = `/v1/assessments/${flow.lesson.assessmentId}/grading-queue`;
  const authoring = `${course}/content/${flow.lesson.id}/authoring`;
  const other = `/v1/assessments/runtime-submissions/${alternate.submissionId}`;
  const snapshot = { course: await request(owner.api, course), owner: await request(owner.api, runtime),
    learner: await request((await renewMember(environment, flow.persona)).api, runtime), queue: await request(owner.api, queue),
    authoring: await request(owner.api, authoring), other: await request(owner.api, other) };
  assert.equal(record(snapshot.course).id, courseId);
  assert.equal(record(snapshot.course).creatorId, owner.userId);
  assert.equal(record(snapshot.owner).submissionId, flow.submissionId);
  assert.equal(record(snapshot.other).submissionId, alternate.submissionId);
  const execution = record(record(snapshot.owner).execution);
  assert.equal(execution.requiresInstructorReview, true);
  const unchanged = async () => {
    const api = (await renewMember(environment, owner)).api;
    assertCoreCodingSnapshotUnchanged('course', await request(api, course), snapshot.course);
    assertCoreCodingSnapshotUnchanged('instructor', await request(api, runtime), snapshot.owner);
    assertCoreCodingSnapshotUnchanged('learner', await request((await renewMember(environment, flow.persona)).api, runtime), snapshot.learner);
    assertCoreCodingSnapshotUnchanged('queue', await request(api, queue), snapshot.queue);
    assertCoreCodingSnapshotUnchanged('authoring', await request(api, authoring), snapshot.authoring);
    assertCoreCodingSnapshotUnchanged('independent', await request(api, other), snapshot.other);
  };
  const assertCapabilities = async (persona: Persona, allowed: boolean) => {
    assert.equal(persona.userId, staff.userId); assert.equal(persona.api.tenantId, staff.api.tenantId);
    const value = record(await request(persona.api, `${course}/access/capabilities`));
    assert.equal(value.courseId, courseId); assert.equal(value.courseExists, true); assert.equal(value.isTenantMember, true);
    assert.equal(value.canReviewAsStaff, allowed);
    for (const key of ['isOwner', 'hasActiveEnrollment', 'canLearn', 'canEdit', 'canPublish']) assert.equal(value[key], false);
  };
  await assertCapabilities(staff, true);
  assertCoreCodingSnapshotUnchanged('instructor', await request(staff.api, runtime), snapshot.owner);
  await expect(teacher.page.getByTestId('resolve-instructor-review')).toBeEnabled();
  const feedback = `Revoked staff draft ${flow.lesson.family}.`;
  await teacher.page.getByTestId('item-score-code').fill('0');
  await teacher.page.getByLabel('Overall feedback', { exact: true }).fill(feedback);
  const api: CodingStaffRevocationEvidence['api'][number][] = [];
  const ui: CodingStaffRevocationEvidence['ui'][number][] = [];
  const failures: unknown[] = [];
  try {
    await lab.setStaffReviewAccess(false);
    await assertCapabilities(staff, false);
    await unchanged();
    await teacher.page.getByTestId('resolve-instructor-review').click();
    await expect(teacher.page.getByRole('alert').filter({ hasText: /forbidden|access denied|permission/i }).first()).toBeVisible();
    await expect(teacher.page.getByTestId('item-score-code')).toHaveValue('0');
    await expect(teacher.page.getByLabel('Overall feedback', { exact: true })).toHaveValue(feedback);
    await expect(teacher.page.getByTestId('resolve-instructor-review')).toBeEnabled();
    await unchanged();
    await capture(teacher.page, `${flow.lesson.family}-revoked-staff-stale-form`);
    const operations = {
      runtime: { method: 'GET', path: runtime, body: undefined },
      queue: { method: 'GET', path: queue, body: undefined },
      review: { method: 'POST', path: `${runtime}/instructor-review`, body: { resolution: {
        schemaVersion: 1, items: [{ itemId: 'code', score: 0, feedback }], feedback,
      }, idempotencyKey: randomUUID() } },
      release: { method: 'POST', path: `${runtime}/release`, body: { expectedRoundId: execution.activeRoundId,
        expectedSubmissionVersion: record(snapshot.owner).version, idempotencyKey: randomUUID(), reason: 'Revoked staff probe.' } },
    };
    await probeCodingReviewApiSessions(staff, async () => {
      const fresh = await renewMember(environment, staff);
      await assertCapabilities(fresh, false);
      return fresh;
    }, async (session, persona) => {
      for (const operation of CODING_STAFF_REVOKED_OPERATIONS) {
        const probe = operations[operation];
        const denied = await fetch(`${persona.api.baseUrl}${probe.path}`, { method: probe.method, redirect: 'error', signal: AbortSignal.timeout(30_000),
          headers: { Authorization: `Bearer ${text(persona.api.token)}`, 'X-Tenant-Id': text(persona.api.tenantId),
            ...(probe.body === undefined ? {} : { 'Content-Type': 'application/json' }) },
          ...(probe.body === undefined ? {} : { body: JSON.stringify(probe.body) }),
        });
        const body = await denied.text();
        assert.equal(denied.status, 403, `Revoked staff ${session} ${operation} must return an actual authorization denial.`);
        const problem = body.trim() ? record(JSON.parse(body)) : {};
        assert.ok(!body.includes(secret) && !body.includes('teacher-notes.txt') &&
          !['execution', 'submittedResponse', 'instructorVisibleContent', 'instructorVisibleResult', 'learnerVisibleResult', 'accessToken', 'files'].some(key => key in problem),
        'Revoked staff received protected academic work.');
        await unchanged();
        api.push({ session, operation, status: denied.status, redactedDenial: true, academicSnapshotsUnchanged: true });
      }
    });
    const paths = { 'submission-list': `/workspace/learning/courses/${slug}/assessments/${flow.lesson.assessmentId}/submissions`,
      speedgrader: `/speedgrader/assessments/${flow.lesson.assessmentId}?course=${encodeURIComponent(slug)}&submission=${flow.submissionId}` };
    for (const locale of CODING_NAVIGATION_LOCALES) for (const route of CODING_STAFF_REVOKED_ROUTES) {
      const denied = await openPage(browser, environment, await renewMember(environment, staff), secret, report, true, pages);
      try {
        const workers = report.runtimeWorkerUrls.length;
        const observed = await observeCodingUiDenial(denied.page, { origin: environment.webBaseUrl, locale, path: paths[route], enrollment: false,
          privateMarkers: [secret, 'teacher-notes.txt', coreCodingSubmissionSource(flow.lesson.family, flow.answer)] });
        await drained(denied);
        assert.equal(denied.workers.size, 0); assert.equal(report.runtimeWorkerUrls.length, workers);
        await unchanged();
        ui.push({ locale, route, ...observed, noRuntimeWorkers: true, academicSnapshotsUnchanged: true });
        await capture(denied.page, `${flow.lesson.family}-revoked-staff-${locale}-${route}`);
      } finally { await closePage(denied); }
    }
  } catch (error) {
    report.errors.push(error instanceof Error ? error.message : 'The revoked staff application proof failed.');
    failures.push(error);
  }
  try {
    await lab.setStaffReviewAccess(true);
    const restored = await renewMember(environment, staff);
    await assertCapabilities(restored, true);
    assertCoreCodingSnapshotUnchanged('instructor', await request(restored.api, runtime), snapshot.owner);
    assertCoreCodingSnapshotUnchanged('queue', await request(restored.api, queue), snapshot.queue);
    await unchanged();
  } catch (error) {
    report.cleanupErrors.push('The owned staff Review grant could not be restored and verified.');
    failures.push(error);
  }
  if (failures.length) throw new AggregateError(failures, 'The revoked staff proof or its owned restoration failed.');
  return { family: flow.lesson.family, role: 'Member', sameActorAndTenant: true, courseRetained: true,
    allowedBefore: true, revokedThroughLab: true, staleReviewDenied: true, staleDraftRetained: true,
    academicSnapshotsUnchanged: true, authoringUnchanged: true, independentSubmissionUnchanged: true,
    restoredThroughLab: true, restoredFrozenAccess: true, api, ui };
}

async function observeConcurrentReviewers(
  first: OwnedPage, second: OwnedPage, owner: Persona, learner: Persona,
  flow: SubmittedCoreFlow, alternate: SubmittedCoreFlow, beforeReview: Record<string, unknown>,
  feedback: string, capture: (page: Page, name: string) => Promise<void>,
): Promise<{ winner: OwnedPage; loser: OwnedPage; feedback: string;
  evidence: Omit<CodingReviewerConcurrentEvidence, 'loserReloadCanonical' | 'releasedAfterRecovery'> }> {
  assert.ok(flow.answer === 'correct' || flow.answer === 'incorrect');
  const locale = flow.answer === 'correct' ? 'en-US' : 'pt-BR';
  const path = `/v1/assessments/runtime-submissions/${flow.submissionId}`;
  const otherPath = `/v1/assessments/runtime-submissions/${alternate.submissionId}`;
  const beforeOther = await request(owner.api, otherPath);
  const originalExecution = record(beforeReview.execution);
  const score = flow.answer === 'correct' ? 10_000 : 0;
  const feedbacks = [feedback, `${feedback} Reviewed in the second session.`] as const;
  const contexts = [first, second] as const;
  for (const [index, context] of contexts.entries()) {
    await context.page.getByTestId('item-score-code').fill(String(score / 100));
    await context.page.getByLabel('Overall feedback', { exact: true }).fill(feedbacks[index]);
  }
  assert.deepEqual(await request(owner.api, path), beforeReview, 'Preparing competing forms changed the pending submission.');
  const transport = await submitCodingReviewerActionsTogether([first.page, second.page], [
    { submissionId: flow.submissionId, score, feedback: feedbacks[0] },
    { submissionId: flow.submissionId, score, feedback: feedbacks[1] },
  ]);
  await expect.poll(async () => record(record(await request(owner.api, path)).execution).requiresInstructorReview,
    { timeout: 60_000, message: 'One competing review must finalize the original round.' }).toBe(false);
  const canonical = record(await request(owner.api, path));
  const execution = record(canonical.execution);
  const result = record(execution.instructorVisibleResult);
  const winnerIndex = feedbacks.findIndex(value => value === result.feedback);
  assert.ok(winnerIndex === 0 || winnerIndex === 1, 'The official result must match exactly one competing draft.');
  const winner = winnerIndex === 0 ? first : second;
  const loser = winnerIndex === 0 ? second : first;
  const winningFeedback = feedbacks[winnerIndex];
  const losingFeedback = feedbacks[winnerIndex === 0 ? 1 : 0];
  await expect(winner.page.getByTestId('result-release-status')).toContainText('Ready to release');
  await expect(winner.page.getByTestId('resolve-instructor-review')).toHaveCount(0);
  await expect(loser.page.getByTestId('grading-panel').getByRole('alert')).toHaveText('Evidence key was already used with a different payload.');
  await expect(loser.page.getByLabel('Overall feedback', { exact: true })).toHaveValue(losingFeedback);
  await expect(loser.page.getByTestId('item-score-code')).toHaveValue(String(score / 100));
  await expect(loser.page.getByTestId('resolve-instructor-review')).toBeEnabled();
  await expect(loser.page.getByTestId('release-result')).toHaveCount(0);
  const finalizedForms = await first.page.getByTestId('release-result').count() + await second.page.getByTestId('release-result').count();
  const conflictingForms = await first.page.getByTestId('grading-panel').getByRole('alert').count() + await second.page.getByTestId('grading-panel').getByRole('alert').count();
  assert.equal(finalizedForms, 1);
  assert.equal(conflictingForms, 1);
  assert.equal(coreScore(result.score), score);
  assert.equal(canonical.submissionId, flow.submissionId);
  assert.equal(canonical.definitionRevisionId, flow.revisionId);
  assert.equal(execution.activeRoundId, originalExecution.activeRoundId);
  assert.deepEqual(execution.submittedResponse, originalExecution.submittedResponse);
  assert.equal(objects(execution.history).length, 1);
  assert.equal(objects(execution.history)[0]?.status, 'Finalized');
  assert.deepEqual(await request(owner.api, otherPath), beforeOther, 'Competing reviews changed an independent submission.');
  const hidden = record(record(await request(learner.api, path)).execution);
  assert.equal(hidden.learnerVisibleResult, null);
  assert.equal(hidden.instructorVisibleResult, null);
  await capture(winner.page, `${flow.lesson.family}-concurrent-review-winner-${locale}`);
  await capture(loser.page, `${flow.lesson.family}-concurrent-review-conflict-${locale}`);
  return { winner, loser, feedback: winningFeedback, evidence: { family: flow.lesson.family, locale,
    schedule: 'barrier-released-browser-actions', contexts: 2, ...transport,
    sameActorAndTenant: true, sameFrozenSubmissionAndRound: true, differentFeedback: true,
    finalizedForms, conflictingForms, rejectedDraftRetained: true, canonicalMatchesWinner: true,
    independentSubmissionUnchanged: true, singleRoundRetained: true, resultWithheld: true } };
}

async function observeStaleReviewer(
  stale: OwnedPage, environment: LearnerHostEnvironment, owner: Persona, learner: Persona,
  flow: SubmittedCoreFlow, alternate: SubmittedCoreFlow, reviewed: Record<string, unknown>,
  feedback: string, capture: (page: Page, name: string) => Promise<void>,
): Promise<Omit<CodingReviewerStaleEvidence, 'releasedAfterRecovery'>> {
  assert.ok(flow.answer === 'correct' || flow.answer === 'incorrect');
  const locale = flow.answer === 'correct' ? 'en-US' : 'pt-BR';
  const path = `/v1/assessments/runtime-submissions/${flow.submissionId}`;
  const otherPath = `/v1/assessments/runtime-submissions/${alternate.submissionId}`;
  const queuePath = `/v1/assessments/${flow.lesson.assessmentId}/grading-queue`;
  const beforeLearner = await request(learner.api, path);
  const beforeOther = await request(owner.api, otherPath);
  const beforeQueue = await request(owner.api, queuePath);
  const execution = record(reviewed.execution);
  assert.equal(execution.requiresInstructorReview, false);
  assert.equal(record(execution.instructorVisibleResult).feedback, feedback);
  assert.equal(objects(execution.history).length, 1);
  assert.equal(objects(execution.history)[0]?.status, 'Finalized');
  assert.equal(record(record(beforeLearner).execution).learnerVisibleResult, null);
  const conflictFeedback = `Conflicting second-session review of ${flow.lesson.family}.`;
  assert.notEqual(feedback, conflictFeedback);
  const score = flow.answer === 'correct' ? 10_000 : 0;
  const panel = stale.page.getByTestId('grading-panel');
  await expect(panel.getByTestId('item-score-code')).toHaveValue(String(score / 100));
  await expect(panel.getByTestId('resolve-instructor-review')).toBeEnabled();
  const itemFeedback = await panel.getByPlaceholder('Item feedback', { exact: true }).inputValue();
  await panel.getByLabel('Overall feedback', { exact: true }).fill(conflictFeedback);
  await panel.getByTestId('resolve-instructor-review').click();
  await expect(panel.getByRole('alert')).toHaveText('Evidence key was already used with a different payload.');
  await expect(panel.getByLabel('Overall feedback', { exact: true })).toHaveValue(conflictFeedback);
  await expect(panel.getByTestId('resolve-instructor-review')).toBeEnabled();
  await expect(panel.getByTestId('release-result')).toHaveCount(0);
  async function assertUnchanged(): Promise<void> {
    assert.deepEqual(await request(owner.api, path), reviewed, 'A rejected stale review changed the canonical result.');
    assert.deepEqual(await request(learner.api, path), beforeLearner, 'A rejected stale review changed learner visibility.');
    assert.deepEqual(await request(owner.api, otherPath), beforeOther, 'A rejected stale review changed another learner.');
    assert.deepEqual(await request(owner.api, queuePath), beforeQueue, 'A rejected stale review changed the queue.');
  }
  await assertUnchanged();
  await capture(stale.page, `${flow.lesson.family}-stale-review-conflict-${locale}`);
  const rejected = await fetch(`${environment.apiBaseUrl}${path}/instructor-review`, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30_000),
    headers: { Authorization: `Bearer ${text(owner.api.token)}`, 'X-Tenant-Id': text(owner.api.tenantId), 'Content-Type': 'application/json' },
    body: JSON.stringify({ idempotencyKey: randomUUID(), resolution: { schemaVersion: 1,
      items: [{ itemId: 'code', score, feedback: itemFeedback.trim() || null }],
      feedback: conflictFeedback, overrideReason: null } }),
  });
  assert.equal(rejected.status, 409, 'A valid conflicting review must fail at the existing completed-stage guard.');
  const problem = record(await rejected.json());
  assert.equal(problem.status, 409);
  assert.equal(problem.detail, 'Evidence key was already used with a different payload.');
  await assertUnchanged();
  await stale.page.reload({ waitUntil: 'load' });
  await expect(panel.getByTestId('result-release-status')).toContainText('Ready to release');
  await expect(panel.getByTestId('resolve-instructor-review')).toHaveCount(0);
  await expect(panel.getByRole('alert')).toHaveCount(0);
  await expect(panel.getByLabel('Overall feedback', { exact: true })).toHaveValue(feedback);
  await expect(panel.getByLabel('Overall feedback', { exact: true })).toBeDisabled();
  await expect(panel.getByTestId('item-score-code')).toHaveValue(String(score / 100));
  await expect(panel.getByTestId('item-score-code')).toBeDisabled();
  await expect(stale.page).toHaveURL(url => url.searchParams.get('submission') === flow.submissionId &&
    codingReviewerDestinations(environment.webBaseUrl, locale, `/speedgrader/assessments/${flow.lesson.assessmentId}`)
      .includes(`${url.origin}${url.pathname}`));
  const editor = stale.page.getByTestId('code-grader-panel').locator('.monaco-editor');
  await expect(editor).toBeVisible({ timeout: 120_000 });
  await assertRenderedEditorSource(stale.page, editor, coreCodingSubmissionSource(flow.lesson.family, flow.answer));
  await drained(stale);
  await assertUnchanged();
  await capture(stale.page, `${flow.lesson.family}-stale-review-recovered-${locale}`);
  return { family: flow.lesson.family, locale, schedule: 'overlapping-sessions-ordered-writes', contexts: 2,
    sameActorAndTenant: true, sameFrozenSubmissionAndRound: true, differentFeedback: true, firstReviewFinalized: true,
    staleErrorVisible: true, staleDraftRetained: true, staleApiStatus: rejected.status, rejectedMutationUnchanged: true,
    independentSubmissionUnchanged: true, singleRoundRetained: true, resultWithheld: true, reloadCanonical: true };
}

async function observeReviewerLocal(
  owned: OwnedPage, environment: LearnerHostEnvironment, owner: Persona, flow: SubmittedCoreFlow,
  locale: CodingReviewerLocalEvidence['locale'], capture: (page: Page, name: string) => Promise<void>,
): Promise<Omit<CodingReviewerLocalEvidence, 'selectionClearedLocalOutput' | 'reloadHasNoLocalResult'>> {
  assert.ok(flow.answer === 'correct' || flow.answer === 'incorrect');
  const { page } = owned;
  const grader = page.getByTestId('code-grader-panel');
  const surface = grader.locator('[data-coding-mode="grader"]');
  const runtimePath = `/v1/assessments/runtime-submissions/${flow.submissionId}`;
  const queuePath = `/v1/assessments/${flow.lesson.assessmentId}/grading-queue`;
  const beforeOwner = record(await request(owner.api, runtimePath));
  const learner = await renewMember(environment, flow.persona);
  const beforeLearner = await request(learner.api, runtimePath);
  const queueBefore = await request(owner.api, queuePath);
  assert.equal(beforeOwner.definitionRevisionId, flow.revisionId);
  const frozen = record(record(beforeOwner.execution).instructorVisibleContent);
  const tests = record(frozen.Tests);
  const publicTests = objects(tests.Public);
  const privateTests = objects(tests.Private);
  assert.equal(publicTests.length, 2);
  assert.equal(privateTests.length, 1);
  const editor = grader.locator('.monaco-editor');
  const source = coreCodingSubmissionSource(flow.lesson.family, flow.answer);
  await assertRenderedEditorSource(page, editor, source);
  await editor.locator('.view-lines').click();
  await page.keyboard.insertText('B3_LOCAL_READ_ONLY_PROBE');
  await assertRenderedEditorSource(page, editor, source);
  const score = page.getByTestId('item-score-code');
  const itemFeedback = page.getByPlaceholder('Item feedback', { exact: true });
  const overallFeedback = page.getByLabel('Overall feedback', { exact: true });
  const formBefore = [await score.inputValue(), await itemFeedback.inputValue(), await overallFeedback.inputValue()];
  let mutatingRequests = 0;
  let startedWorkers = 0;
  const origins = [new URL(environment.webBaseUrl).origin, new URL(environment.apiBaseUrl).origin];
  const observeRequest = (request: import('playwright/test').Request) => {
    if (origins.includes(new URL(request.url()).origin) && !['GET', 'HEAD', 'OPTIONS'].includes(request.method())) mutatingRequests++;
  };
  const observeWorker = (worker: Worker) => { if (/worker-entry|emception.*worker/i.test(worker.url())) startedWorkers++; };
  page.on('request', observeRequest);
  page.on('worker', observeWorker);
  try {
    console.log(`[coding-official-host] reviewer-local ${flow.lesson.family} ${locale} ${flow.answer}`);
    const run = surface.getByRole('button', { name: 'Run full tests', exact: true });
    await expect(run).toBeEnabled({ timeout: 120_000 });
    await assertCodingControlUnobscured(run);
    await run.click();
    const result = grader.getByTestId('test-results-panel');
    await expect(result).toBeVisible({ timeout: 120_000 });
    const passedCases = flow.answer === 'correct' ? 3 : 0;
    const failedCases = flow.answer === 'correct' ? 0 : 3;
    const localEstimate = flow.answer === 'correct' ? 100 : 0;
    await expect(result.getByText(`${passedCases} passed`, { exact: true })).toBeVisible();
    await expect(result.getByText(`${failedCases} failed`, { exact: true })).toBeVisible();
    await expect(result.getByText('3 total', { exact: true })).toBeVisible();
    await expect(result.getByText(`Estimate: ${localEstimate} / 100`, { exact: true })).toBeVisible();
    await expect(result.getByText('This preview is not an official grade.', { exact: true })).toBeVisible();
    await expect(run).toBeEnabled();
    await drained(owned);
    assert.ok(startedWorkers > 0, 'Local review must start a real runtime, not only render a result.');
    let diagnosticFormat: CodingReviewerLocalEvidence['diagnosticFormat'] = 'none';
    for (const [index, test] of [...publicTests, ...privateTests].entries()) {
      const row = result.getByTestId(`test-case-${index}`);
      await expect(row).toContainText(text(test.Name));
      if (flow.answer === 'incorrect') {
        await assertCodingControlUnobscured(row);
        await row.click();
        const diagnostic = result.getByTestId(`test-case-diagnostic-${index}`);
        await expect(diagnostic).toBeVisible();
        diagnosticFormat = assertCodingReviewerWrongAnswerDiagnostic(flow.lesson.family, index, text(await diagnostic.textContent()));
        await expect(row).toHaveAttribute('aria-expanded', 'true');
        if (index === 0) await capture(page, `${flow.lesson.family}-reviewer-diagnostic-${locale}-${flow.answer}`);
        await row.click();
        await expect(diagnostic).toHaveCount(0);
      } else await expect(row).not.toHaveAttribute('aria-expanded');
    }
    await capture(page, `${flow.lesson.family}-reviewer-local-${locale}-${flow.answer}`);
    let consoleEvidence: CodingReviewerLocalEvidence['console'] = { kind: 'function-harness' };
    if (flow.lesson.family === 'standard-io') {
      const program = surface.getByRole('button', { name: 'Run program', exact: true });
      await expect(program).toBeEnabled();
      await assertCodingControlUnobscured(program);
      const beforeEmptyInput = startedWorkers;
      await program.click();
      const consoleRegion = grader.getByRole('region', { name: 'Program execution', exact: true });
      await expect(consoleRegion.getByRole('status')).toHaveText('Program: completed (exit 1)', { timeout: 120_000 });
      await expect(program).toBeEnabled();
      await drained(owned);
      assert.ok(startedWorkers > beforeEmptyInput, 'The empty-input console command must start its own real runtime.');
      const input = grader.getByRole('textbox', { name: 'Program stdin', exact: true });
      await assertCodingControlUnobscured(input);
      await input.fill('2 3\n');
      await expect(input).toHaveValue('2 3\n');
      const beforeConfiguredInput = startedWorkers;
      await program.click();
      await expect(consoleRegion.getByRole('status')).toHaveText('Program: completed (exit 0)', { timeout: 120_000 });
      await expect(program).toBeEnabled();
      await drained(owned);
      assert.ok(startedWorkers > beforeConfiguredInput, 'The configured-input console command must start its own real runtime.');
      const stdoutTab = consoleRegion.getByRole('tab', { name: 'Standard output', exact: true });
      await assertCodingControlUnobscured(stdoutTab);
      await stdoutTab.click();
      const stdout = consoleRegion.getByTestId('program-stdout');
      await expect.poll(async () => (await stdout.locator('.xterm-accessibility-tree').textContent())?.trim()).toBe(flow.answer === 'correct' ? '5' : '999');
      const stderrTab = consoleRegion.getByRole('tab', { name: 'Standard error', exact: true });
      await assertCodingControlUnobscured(stderrTab);
      await stderrTab.click();
      await expect.poll(async () => (await consoleRegion.getByTestId('program-stderr').locator('.xterm-accessibility-tree').textContent())?.trim()).toBe('');
      await stdoutTab.click();
      await expect.poll(async () => (await stdout.locator('.xterm-accessibility-tree').textContent())?.trim()).toBe(flow.answer === 'correct' ? '5' : '999');
      await capture(page, `${flow.lesson.family}-reviewer-console-${locale}-${flow.answer}`);
      consoleEvidence = { kind: 'standard-io', emptyInputExitCode: 1, configuredInputExitCode: 0,
        inputApplied: true, stdoutMatches: true, stderrEmpty: true, channelsReachable: true };
    }
    assert.deepEqual([await score.inputValue(), await itemFeedback.inputValue(), await overallFeedback.inputValue()], formBefore,
      'Local execution must not modify the official review form.');
    await assertRenderedEditorSource(page, editor, source);
    assert.deepEqual(await request(owner.api, runtimePath), beforeOwner, 'Local review changed the official runtime.');
    assert.deepEqual(await request(learner.api, runtimePath), beforeLearner, 'Local review changed learner-visible academic state.');
    assert.deepEqual(await request(owner.api, queuePath), queueBefore, 'Local review changed the grading queue.');
    assert.equal(mutatingRequests, 0, 'Local execution must not send mutating HTTP requests.');
    return { family: flow.lesson.family, locale, answer: flow.answer, publicCases: publicTests.length, privateCases: privateTests.length,
      passedCases, failedCases, localEstimate, nonofficialLabelVisible: true, diagnosticsChecked: true, diagnosticFormat,
      runtimeStartedAndReleased: true, frozenSourceReadOnly: true, frozenRevisionRetained: true,
      reviewFormUnchanged: true, academicSnapshotsUnchanged: true, mutatingRequests, console: consoleEvidence };
  } finally {
    page.off('request', observeRequest);
    page.off('worker', observeWorker);
  }
}

async function observeReviewerSelection(
  owned: OwnedPage, environment: LearnerHostEnvironment, owner: Persona, original: SubmittedCoreFlow, alternate: SubmittedCoreFlow,
  locale: CodingReviewerSelectionEvidence['locale'], capture: (page: Page, name: string) => Promise<void>,
): Promise<{ selection: CodingReviewerSelectionEvidence; viewport: CodingReviewerViewportEvidence; local: CodingReviewerLocalEvidence[] }> {
  const { page } = owned;
  assert.equal(original.lesson, alternate.lesson);
  assert.notEqual(original.persona.userId, alternate.persona.userId);
  const queuePath = `/v1/assessments/${original.lesson.assessmentId}/grading-queue`;
  const queueBefore = record(await request(owner.api, queuePath));
  const queue = objects(queueBefore.items);
  const originalUrl = new URL(page.url());
  const destinations = codingReviewerDestinations(originalUrl.origin, locale, `/speedgrader/assessments/${original.lesson.assessmentId}`);
  assert.ok(destinations.includes(`${originalUrl.origin}${originalUrl.pathname}`), 'Reviewer selection must retain the known assessment and locale.');
  const snapshots = new Map<string, unknown>();
  for (const flow of [original, alternate]) {
    snapshots.set(flow.submissionId, await request(owner.api, `/v1/assessments/runtime-submissions/${flow.submissionId}`));
  }
  const picker = page.getByRole('combobox', { name: 'Select submission', exact: true });
  function item(flow: SubmittedCoreFlow) {
    const index = queue.findIndex(value => value.submissionId === flow.submissionId);
    const selected = queue[index];
    assert.ok(selected && index >= 0, 'The selected submission must belong to this authorized queue.');
    assert.equal(selected.userId, flow.persona.userId, 'The queue submission belongs to another learner.');
    return { index, name: text(selected.displayName) };
  }
  assert.notEqual(item(original).name, item(alternate).name, 'The independent learner must have an identifiable queue label.');
  async function assertTarget(flow: SubmittedCoreFlow): Promise<void> {
    const expected = item(flow);
    await expect(picker).toContainText(expected.name);
    await expect(page.getByTestId('item-counter')).toHaveText(`${expected.index + 1} of ${queue.length}`);
    await expect(page).toHaveURL(url => destinations.includes(`${url.origin}${url.pathname}`) &&
      url.searchParams.get('course') === originalUrl.searchParams.get('course') && url.searchParams.get('submission') === flow.submissionId);
    const editor = page.getByTestId('code-grader-panel').locator('.monaco-editor');
    await expect(editor).toBeVisible({ timeout: 120_000 });
    await assertRenderedEditorSource(page, editor, coreCodingSubmissionSource(flow.lesson.family, flow.answer));
    await expect(page.getByTestId('item-score-code')).toHaveValue(flow.answer === 'correct' ? '100' : '0');
  }
  async function select(flow: SubmittedCoreFlow): Promise<void> {
    const expected = item(flow);
    await assertCodingControlUnobscured(picker);
    await picker.focus();
    await picker.press('Enter');
    const option = page.getByRole('option').filter({ hasText: expected.name });
    await expect(option).toHaveCount(1);
    await expect(option).toBeVisible();
    await page.keyboard.press('Home');
    for (let index = 0; index < expected.index; index++) await page.keyboard.press('ArrowDown');
    await expect(option).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(picker).toHaveAttribute('aria-expanded', 'false');
    await expect(picker).toBeFocused();
    await assertTarget(flow);
    await expect(page).toHaveURL(url => url.searchParams.get('nav') === String(expected.index));
  }
  async function assertLocalEmpty(): Promise<void> {
    const grader = page.getByTestId('code-grader-panel');
    await expect(grader.getByText('No preview run yet.', { exact: true })).toBeVisible();
    await expect(grader.getByTestId('computed-score')).toHaveCount(0);
    await expect(grader.getByTestId('test-results-panel')).toHaveCount(0);
    await expect(grader.getByRole('region', { name: 'Program execution', exact: true })).toHaveCount(0);
    await drained(owned);
  }
  await assertTarget(original);
  await assertLocalEmpty();
  const originalLocal = await observeReviewerLocal(owned, environment, owner, original, locale, capture);
  await select(alternate);
  await assertLocalEmpty();
  const alternateLocal = await observeReviewerLocal(owned, environment, owner, alternate, locale, capture);
  await select(original);
  await assertLocalEmpty();
  await select(alternate);
  await page.reload({ waitUntil: 'load' });
  await assertTarget(alternate);
  await assertLocalEmpty();
  await capture(page, `${original.lesson.family}-reviewer-selection-${locale}`);
  await select(original);
  await page.reload({ waitUntil: 'load' });
  await assertTarget(original);
  await assertLocalEmpty();
  await capture(page, `${original.lesson.family}-reviewer-restored-${locale}`);
  const wide = page.viewportSize();
  assert.ok(wide && wide.width >= 1024, 'The reviewer viewport proof must start from its existing wide context.');
  const headerControls = [
    { label: 'back', control: page.getByRole('link', { name: 'Back to submissions', exact: true }) },
    { label: 'previous', control: page.getByRole('button', { name: 'Previous submission', exact: true }) },
    { label: 'next', control: page.getByRole('button', { name: 'Next submission', exact: true }) },
    { label: 'picker', control: picker },
  ];
  async function contained(control: Locator, label: string): Promise<void> {
    try { await assertCodingControlUnobscured(control); }
    catch (error) { throw new Error(`Reviewer viewport ${label}: control is not reachable.`, { cause: error }); }
    assert.equal(await control.evaluate(element => {
      const bounds = element.getBoundingClientRect();
      return bounds.width > 0 && bounds.left >= -1 && bounds.right <= innerWidth + 1;
    }), true, `Reviewer viewport ${label}: controls must fit, not only expose their center.`);
  }
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await capture(page, `${original.lesson.family}-reviewer-narrow-initial-${locale}`);
    await assertNoHorizontalOverflow(page, 'Narrow reviewer');
    for (const { control, label } of headerControls) await contained(control, label);
    await assertTarget(original);
    const grader = page.getByTestId('code-grader-panel');
    await assertCodingEditorReachable(grader.locator('.monaco-editor'));
    const output = grader.getByRole('region', { name: 'Execution and test results', exact: true });
    await contained(output.getByText('No preview run yet.', { exact: true }), 'idle-output');
    for (const { control, label } of [
      { label: 'score', control: page.getByTestId('item-score-code') },
      { label: 'feedback', control: page.getByLabel('Overall feedback', { exact: true }) },
      { label: 'review', control: page.getByTestId('resolve-instructor-review') },
    ]) {
      await contained(control, label);
    }
    await select(alternate);
    await page.reload({ waitUntil: 'load' });
    await assertTarget(alternate);
    for (const { control, label } of headerControls) await contained(control, label);
    await assertNoHorizontalOverflow(page, 'Selected narrow reviewer');
    await capture(page, `${original.lesson.family}-reviewer-narrow-selected-${locale}`);
    await select(original);
    await page.reload({ waitUntil: 'load' });
    await assertTarget(original);
    await assertNoHorizontalOverflow(page, 'Restored narrow reviewer');
    await capture(page, `${original.lesson.family}-reviewer-narrow-restored-${locale}`);
  } finally { await page.setViewportSize(wide); }
  await assertTarget(original);
  for (const { control, label } of headerControls) await contained(control, label);
  for (const flow of [original, alternate]) {
    assert.ok(isDeepStrictEqual(snapshots.get(flow.submissionId), await request(owner.api, `/v1/assessments/runtime-submissions/${flow.submissionId}`)),
      'Reviewer navigation must not mutate either academic snapshot.');
  }
  assert.ok(isDeepStrictEqual(queueBefore, await request(owner.api, queuePath)), 'Reviewer navigation changed the academic queue.');
  return {
    local: [originalLocal, alternateLocal].map(value => ({ ...value, selectionClearedLocalOutput: true, reloadHasNoLocalResult: true })),
    selection: { family: original.lesson.family, locale, closedLabelMatchesQueue: true, keyboardSelectionMatchesTarget: true,
      frozenSourceMatchesTarget: true, gradingScoreMatchesTarget: true, reloadPreservesTarget: true,
      returnRestoresOriginal: true, academicSnapshotsUnchanged: true },
    viewport: { family: original.lesson.family, locale, width: 390, height: 844, controlsContained: true, controlsHitTested: true,
      frozenSourceReachable: true, idleOutputReachable: true, keyboardSelectionMatchesTarget: true, reloadPreservesTarget: true,
      returnRestoresOriginal: true, wideContextRestored: true, academicSnapshotsUnchanged: true },
  };
}

type CoreCodingAnswer = CoreCodingFlowEvidence['answer'] | CoreCodingTechnicalFlowEvidence['outcome'];

export function coreCodingSubmissionSource(family: Family, answer: CoreCodingAnswer | 'timeout'): string {
  if (answer === 'timeout') return family === 'function'
    ? 'int add(int, int) { volatile int running = 1; while (running) {} return 0; }\n'
    : 'int main() { volatile int running = 1; while (running) {} return 0; }\n';
  if (answer === 'compile-error') return family === 'function'
    ? 'int add(int left, int right) { return left + ; }\n'
    : 'int main() { return ; }\n';
  if (answer === 'runtime-error') return family === 'function'
    ? '#include <cstdlib>\nint add(int, int) { std::_Exit(7); }\n'
    : 'int main() { return 7; }\n';
  return coreSolution(family, answer === 'correct');
}

function coreScore(value: unknown): number {
  assert.ok(typeof value === 'number' && Number.isSafeInteger(value), 'A real integer ScoreValue is required.');
  return value;
}

async function pasteCoreSource(page: Page, surface: Locator, source: string): Promise<void> {
  await view(surface, 'Code');
  const editor = surface.locator('.monaco-editor');
  await editor.locator('.view-lines').click();
  await page.keyboard.press('ControlOrMeta+KeyA');
  await editor.getByRole('textbox').evaluate((target, value) => {
    const data = new DataTransfer();
    data.setData('text/plain', value);
    target.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }));
  }, source);
  await assertRenderedEditorSource(page, editor, source);
}

async function observeCorePrivateProjection(
  owned: OwnedPage, environment: LearnerHostEnvironment, owner: Persona, learner: Persona,
  courseId: string, lesson: Lesson, submissionId: string, frozenRevisionId: string, secret: string, stage: CodingPrivateProjectionEvidence['stage'],
): Promise<CodingPrivateProjectionEvidence> {
  const runtimePath = `/v1/assessments/runtime-submissions/${submissionId}`;
  const beforeOwner = await request(owner.api, runtimePath);
  const beforeLearner = await request(learner.api, runtimePath);
  const get = async (actor: Persona, path: string, expected: number) => {
    const response = await fetch(`${actor.api.baseUrl}${path}`, {
      redirect: 'error', signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${text(actor.api.token)}`, 'X-Tenant-Id': text(actor.api.tenantId) },
    });
    assert.equal(response.status, expected, 'A private projection read has an unexpected HTTP result.');
    const body = await response.text();
    if (actor.userId === learner.userId) assert.ok(!body.includes(secret), 'A learner API read contains private fixture data.');
    return { status: response.status, body: expected === 403 && !body.trim() ? {} : record(JSON.parse(body)) };
  };
  const path = `/v1/courses/${courseId}/content/${lesson.id}/coding-assignment`;
  const privateMarker = `${secret}-${lesson.family}`;
  const full = await get(owner, `${path}/full`, 200);
  const files = record(record(full.body.data).files);
  assert.ok(record(files['/home/user/teacher-notes.txt']).content === privateMarker, 'The owner must positively observe the private file.');
  assert.equal(objects(record(full.body.tests).private).length, 1);
  assert.ok(objects(record(full.body.tests).private)[0]?.name === privateMarker, 'The owner private case must match its family canary.');
  const references = objects(full.body.validationSolutions);
  assert.equal(references.length, 1);
  assert.ok(text(objects(references[0]?.files)[0]?.content).includes(`${privateMarker}-reference`), 'The owner reference-source canary is missing.');
  const denied = await get(learner, `${path}/full`, 403);
  assert.ok(!['data', 'tests', 'validationSolutions', 'definition', 'files'].some(key => key in denied.body), 'The denied definition contains protected fields.');
  const publicRead = await get(learner, path, 200);
  const publicFiles = record(record(publicRead.body.data).files);
  assert.deepEqual(Object.keys(publicFiles), [sourcePath]);
  assert.equal(objects(record(publicRead.body.tests).public).length, 2);
  assert.equal(objects(record(publicRead.body.tests).private).length, 0);
  assert.ok(publicRead.body.validationSolutions === null || publicRead.body.validationSolutions === undefined);
  const runtime = await get(learner, runtimePath, 200);
  assert.equal(runtime.body.submissionId, submissionId);
  assert.equal(runtime.body.definitionRevisionId, frozenRevisionId);
  const execution = record(runtime.body.execution);
  assert.equal(execution.definitionRevisionId, frozenRevisionId);
  assert.equal(execution.context, 'official-submission');
  assert.equal(execution.instructorVisibleContent, null);
  assert.equal(execution.instructorVisibleResult, null);
  const item = record(record(record(execution.delivery).items).code);
  assert.equal(item.adapterKey, 'code-assessment-type');
  assert.equal(item.adapterVersion, '1');
  const delivery = record(record(item.learnerPayload).definition);
  assert.deepEqual(Object.keys(record(record(delivery.Data).Files)), [sourcePath]);
  assert.equal(objects(record(delivery.Tests).Public).length, 2);
  const privateTests = objects(record(delivery.Tests).Private);
  assert.equal(privateTests.length, 0);
  assert.ok(delivery.ValidationSolutions === null || delivery.ValidationSolutions === undefined);
  const session = await owned.context.request.get(`${environment.webBaseUrl}/api/auth/session`);
  assert.equal(session.status(), 200);
  const identity = record(await session.json());
  assert.equal(record(identity.user).id, learner.userId);
  assert.equal(identity.tenantId, learner.api.tenantId);
  const surface = await readySolver(owned);
  await view(surface, 'Code');
  const tabs = surface.getByRole('tablist', { name: 'Source files', exact: true }).getByRole('tab');
  await expect(tabs).toHaveCount(1);
  await expect(tabs.first()).toHaveAttribute('title', sourcePath);
  const collector = owned.privacy;
  assert.ok(collector, 'The learner privacy observer must be installed before navigation.');
  await collector.inspectDocument();
  await collector.drain();
  const storage = await collector.inspectStorage({ tenantId: text(learner.api.tenantId), userId: learner.userId,
    revisionId: frozenRevisionId, submissionId, publicPath: sourcePath, workspaceId: 'gameguild-coding-cpp' });
  assert.ok(isDeepStrictEqual(await request(owner.api, runtimePath), beforeOwner), 'Privacy reads changed the instructor academic snapshot.');
  assert.ok(isDeepStrictEqual(await request(learner.api, runtimePath), beforeLearner), 'Privacy reads changed the learner academic snapshot.');
  return { family: lesson.family, stage, memberSessionVerified: true, sameSubmissionRevision: true,
    ownerDefinitionStatus: full.status, learnerDefinitionStatus: denied.status, publicDefinitionStatus: publicRead.status,
    runtimeStatus: runtime.status, publicFileCount: Object.keys(publicFiles).length,
    publicTestCount: objects(record(publicRead.body.tests).public).length, privateTestCount: privateTests.length,
    referenceSolutionCount: 0, ownerPrivateCanariesVerified: true, publicProjectionMatched: true,
    workspaceTabsMatched: true, documentScanned: true, responseReads: collector.scannedResponses,
    browserLogObserverActive: collector.logObserverActive, browserLogRecords: collector.scannedLogs,
    storage, academicSnapshotsUnchanged: true, privateLeaks: collector.privateLeaks };
}

async function rejectInvalidCoreSubmissions(
  owner: Persona, learner: Persona, lesson: Lesson, submissionId: string, secret: string,
): Promise<Omit<CoreCodingSubmissionNegativeEvidence, 'learnerCanSubmitAfterRejection' | 'validSubmissionRecovered'>> {
  const path = `/v1/assessments/runtime-submissions/${submissionId}`;
  const beforeOwner = record(await request(owner.api, path));
  const beforeLearner = record(await request(learner.api, path));
  const execution = record(beforeOwner.execution);
  assert.equal(beforeOwner.submissionId, submissionId);
  assert.equal(beforeOwner.assessmentId, lesson.assessmentId);
  assert.equal(beforeOwner.definitionRevisionId, lesson.revisionId);
  assert.equal(execution.definitionRevisionId, lesson.revisionId);
  assert.equal(execution.context, 'official-submission');
  assert.equal(beforeOwner.attemptNumber, 1);
  assert.equal(beforeOwner.contentCompleted, false);
  assert.equal(beforeOwner.submittedAt, null);
  assert.equal(execution.submittedResponse, null);
  assert.equal(execution.activeRoundId, null);
  assert.equal(execution.instructorVisibleResult, null);
  assert.equal(execution.learnerVisibleResult, null);
  assert.equal(objects(execution.history).length, 0);
  assert.equal(record(beforeLearner.execution).instructorVisibleContent, null);
  const rejections: CoreCodingSubmissionNegativeEvidence['rejections'][number][] = [];
  // Reusing this rejected key across different invalid bodies also proves that
  // an earlier rejection did not persist an idempotency receipt.
  const idempotencyKey = randomUUID();
  for (const { variant, response: invalid } of invalidCoreCodingResponses(lesson.family)) {
    const response = await fetch(`${learner.api.baseUrl}${path}/submit`, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${text(learner.api.token)}`, 'X-Tenant-Id': text(learner.api.tenantId), 'Content-Type': 'application/json' },
      body: JSON.stringify({ response: invalid, idempotencyKey }),
    });
    assert.equal(response.status, 400, `The ${lesson.family} ${variant} submission must be rejected before grading.`);
    const body = await response.text();
    assert.ok(!body.includes(secret) && !body.includes('ValidationSolutions') && !body.includes('"Private"'),
      'A rejected submission disclosed private assessment material.');
    const problem = record(JSON.parse(body));
    assert.equal(problem.status, 400);
    assert.equal(problem.title, 'Bad Request');
    assert.ok(isDeepStrictEqual(await request(owner.api, path), beforeOwner),
      `The ${variant} rejection changed the instructor-visible submission, frozen content, result or round.`);
    assert.ok(isDeepStrictEqual(await request(learner.api, path), beforeLearner),
      `The ${variant} rejection changed the learner-visible submission or result.`);
    rejections.push({ variant, status: response.status, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, redactedProblem: true });
  }
  return { family: lesson.family, observedContext: text(execution.context), frozenIdentityUnchanged: true,
    attemptCount: coreScore(beforeOwner.attemptNumber), roundCount: objects(execution.history).length,
    noResultBeforeOrAfterRejection: true, rejections };
}

async function observeUnavailableCoreWorker(
  worker: CoreCodingWorkerControl, student: OwnedPage, surface: Locator,
  owner: Persona, learner: Persona, lesson: Lesson, submissionId: string, expected: CodeSubmissionEnvelope, secret: string,
): Promise<{ observation: Omit<CoreCodingWorkerNegativeEvidence, 'captureRequests' | 'sameResponseAndKey' | 'validSubmissionRecovered'>;
  dispatch: SubmittedCoreFlow['dispatches'][number] }> {
  const path = `/v1/assessments/runtime-submissions/${submissionId}`;
  const beforeOwner = record(await request(owner.api, path));
  const beforeLearner = record(await request(learner.api, path));
  const execution = record(beforeOwner.execution);
  assert.equal(beforeOwner.submissionId, submissionId);
  assert.equal(beforeOwner.definitionRevisionId, lesson.revisionId);
  assert.equal(beforeOwner.attemptNumber, 1);
  assert.equal(beforeOwner.contentCompleted, false);
  assert.equal(beforeOwner.submittedAt, null);
  assert.equal(execution.context, 'official-submission');
  assert.equal(execution.submittedResponse, null);
  assert.equal(execution.activeRoundId, null);
  assert.equal(execution.instructorVisibleResult, null);
  assert.equal(execution.learnerVisibleResult, null);
  assert.equal(objects(execution.history).length, 0);
  const matcher = `**/activities/assessment-${lesson.assessmentId}*`;
  const dispatches: SubmittedCoreFlow['dispatches'] = [];
  await worker.unavailable(async () => {
    await observeCodingRoute(student.page, matcher, async (route) => {
      const incoming = route.request();
      if (incoming.method() === 'POST' && incoming.headers()['next-action'] && incoming.postData()?.includes('"code-files"')) {
        const raw: unknown = JSON.parse(incoming.postData() ?? '');
        assert.ok(Array.isArray(raw) && raw.length === 3);
        const args: readonly unknown[] = raw;
        assert.equal(args[0], submissionId);
        assert.ok(isDeepStrictEqual(args[1], expected), 'The failed submit changed the visible work.');
        dispatches.push({ response: structuredClone(expected), key: text(args[2]) });
      }
      // Observe the actual Server Action; do not replace its response.
      await route.continue();
    }, async () => {
      await student.page.getByRole('button', { name: 'Submit', exact: true }).click();
      await expect(student.page.locator('form').getByRole('alert').filter({ hasText: 'The trusted Code worker requires existing absolute asset directories.' }))
        .toHaveText('The trusted Code worker requires existing absolute asset directories.', { timeout: 60_000 });
      await expect(student.page.getByRole('button', { name: 'Retry submission', exact: true })).toBeEnabled();
      await expect(student.page.getByRole('status').filter({ hasText: 'Submission not confirmed.' })).toBeVisible();
      await expect(student.page.getByRole('status').filter({ hasText: 'Submission received.' })).toHaveCount(0);
      await assertRenderedEditorSource(student.page, surface.locator('.monaco-editor'), coreCodingSubmissionSource(lesson.family, 'correct'));
      assert.equal(dispatches.length, 1);
      const captured = dispatches[0];
      assert.ok(captured);
      const response = await fetch(`${learner.api.baseUrl}${path}/submit`, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30_000),
        headers: { Authorization: `Bearer ${text(learner.api.token)}`, 'X-Tenant-Id': text(learner.api.tenantId), 'Content-Type': 'application/json' },
        body: JSON.stringify({ response: captured.response, idempotencyKey: captured.key }),
      });
      assert.equal(response.status, 409, 'An unavailable deployment worker must reject without an academic receipt.');
      const body = await response.text();
      assert.ok(!body.includes(secret) && !body.includes('ValidationSolutions') && !body.includes(worker.scriptPath) && !body.includes(worker.browserDirectory), 'The worker failure disclosed private data.');
      const problem = record(JSON.parse(body));
      assert.equal(problem.status, 409);
      assert.equal(problem.detail, 'The trusted Code worker requires existing absolute asset directories.');
      assert.ok(isDeepStrictEqual(await request(owner.api, path), beforeOwner), 'An unavailable worker mutated the instructor academic snapshot.');
      assert.ok(isDeepStrictEqual(await request(learner.api, path), beforeLearner), 'An unavailable worker mutated the learner academic snapshot.');
    });
  });
  const dispatch = dispatches[0];
  assert.ok(dispatch);
  return { dispatch, observation: { family: lesson.family, observedContext: text(execution.context), unavailableStatus: 409,
    instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, frozenIdentityUnchanged: true,
    noResultBeforeOrAfterFailure: true, attemptCount: 1, roundCount: 0, errorVisible: true, retryVisible: true, workerRestored: true } };
}

async function observeCoreProgramTimeout(
  student: OwnedPage, surface: Locator, owner: Persona, learner: Persona,
  lesson: Lesson, submissionId: string, secret: string,
): Promise<{ readonly dispatch: SubmittedCoreFlow['dispatches'][number];
  readonly observation: Omit<CoreCodingTimeoutNegativeEvidence, 'newIntentAfterReload' | 'validSubmissionRecovered'> }> {
  const path = `/v1/assessments/runtime-submissions/${submissionId}`;
  const beforeOwner = record(await request(owner.api, path));
  const beforeLearner = record(await request(learner.api, path));
  const execution = record(beforeOwner.execution);
  assert.equal(beforeOwner.submissionId, submissionId);
  assert.equal(beforeOwner.assessmentId, lesson.assessmentId);
  assert.equal(beforeOwner.definitionRevisionId, lesson.revisionId);
  assert.equal(execution.definitionRevisionId, lesson.revisionId);
  assert.equal(execution.context, 'official-submission');
  assert.equal(beforeOwner.attemptNumber, 1);
  assert.equal(beforeOwner.contentCompleted, false);
  assert.equal(beforeOwner.submittedAt, null);
  for (const key of ['submittedResponse', 'activeRoundId', 'instructorVisibleResult', 'learnerVisibleResult']) assert.equal(execution[key], null);
  assert.equal(objects(execution.history).length, 0);
  const timeLimitMs = coreScore(record(record(record(execution.instructorVisibleContent).Execution).Limits).TimeLimitMs);
  assert.equal(timeLimitMs, 5000, 'The timeout must exercise the actual frozen program limit.');
  const source = coreCodingSubmissionSource(lesson.family, 'timeout');
  await pasteCoreSource(student.page, surface, source);
  const expected: CodeSubmissionEnvelope = { schemaVersion: 1, contentType: 'coding-assignment', payloadSchema: 'code-files',
    payload: { files: { [sourcePath]: { content: source, encoding: 'text' } } } };
  const dispatches: SubmittedCoreFlow['dispatches'] = [];
  const matcher = `**/activities/assessment-${lesson.assessmentId}*`;
  const message = 'Code execution exceeded its runtime budget. No grade was recorded. Review your code and retry this submission.';
  await student.page.route(matcher, async route => {
    const incoming = route.request();
    if (incoming.method() === 'POST' && incoming.headers()['next-action'] && incoming.postData()?.includes('"code-files"')) {
      const args: unknown = JSON.parse(incoming.postData() ?? '');
      assert.ok(Array.isArray(args) && args.length === 3);
      assert.equal(args[0], submissionId);
      assert.ok(isDeepStrictEqual(args[1], expected), 'The timeout request must match visible student source.');
      dispatches.push({ response: structuredClone(expected), key: text(args[2]) });
    }
    await route.continue();
  });
  try {
    await student.page.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(student.page.locator('form').getByRole('alert').filter({ hasText: message })).toHaveText(message, { timeout: 330_000 });
    await expect(student.page.getByRole('button', { name: 'Retry submission', exact: true })).toBeEnabled();
    await expect(student.page.getByRole('status').filter({ hasText: 'Submission not confirmed.' })).toBeVisible();
    await expect(student.page.getByRole('status').filter({ hasText: 'Submission received.' })).toHaveCount(0);
    await assertRenderedEditorSource(student.page, surface.locator('.monaco-editor'), source);
    assert.equal(dispatches.length, 1);
    assert.ok(isDeepStrictEqual(await request(owner.api, path), beforeOwner), 'A program timeout mutated the instructor academic snapshot.');
    assert.ok(isDeepStrictEqual(await request(learner.api, path), beforeLearner), 'A program timeout mutated the learner academic snapshot.');
    const captured = dispatches[0];
    assert.ok(captured);
    // Replaying the same rejected intent must run and fail again, not replay a grade receipt.
    const response = await fetch(`${learner.api.baseUrl}${path}/submit`, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(330_000),
      headers: { Authorization: `Bearer ${text(learner.api.token)}`, 'X-Tenant-Id': text(learner.api.tenantId), 'Content-Type': 'application/json' },
      body: JSON.stringify({ response: captured.response, idempotencyKey: captured.key }),
    });
    assert.equal(response.status, 409, 'A program timeout must reject without an academic receipt.');
    const body = await response.text();
    assert.ok(!body.includes(secret) && !body.includes('ValidationSolutions') && !body.includes('teacher-notes'), 'A program timeout disclosed private assessment material.');
    const problem = record(JSON.parse(body));
    assert.equal(problem.status, 409);
    assert.equal(problem.detail, message);
    assert.ok(isDeepStrictEqual(await request(owner.api, path), beforeOwner), 'Repeated timeout changed the instructor academic snapshot.');
    assert.ok(isDeepStrictEqual(await request(learner.api, path), beforeLearner), 'Repeated timeout changed the learner academic snapshot.');
    return { dispatch: captured, observation: { family: lesson.family, observedContext: text(execution.context), timeoutStatus: response.status,
      reportedBudget: 'runtime', timeLimitMs, captureRequests: dispatches.length, sameRejectedResponseAndKey: true,
      instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, frozenIdentityUnchanged: true,
      noResultBeforeOrAfterFailure: true, attemptCount: 1, roundCount: 0, errorVisible: true, retryVisible: true, editorPreserved: true } };
  } finally { await student.page.unroute(matcher); }
}

async function observeCoreOfficialCancellation(
  worker: CoreCodingWorkerControl, student: OwnedPage, surface: Locator, owner: Persona, learner: Persona,
  lesson: Lesson, submissionId: string, dispatch: SubmittedCoreFlow['dispatches'][number],
): Promise<Omit<CoreCodingCancellationNegativeEvidence, 'validSubmissionRecovered'>> {
  const path = `/v1/assessments/runtime-submissions/${submissionId}`;
  const beforeOwner = record(await request(owner.api, path));
  const beforeLearner = record(await request(learner.api, path));
  const execution = record(beforeOwner.execution);
  assert.equal(beforeOwner.submissionId, submissionId);
  assert.equal(beforeOwner.assessmentId, lesson.assessmentId);
  assert.equal(beforeOwner.definitionRevisionId, lesson.revisionId);
  assert.equal(execution.definitionRevisionId, lesson.revisionId);
  assert.equal(execution.context, 'official-submission');
  assert.equal(beforeOwner.attemptNumber, 1);
  assert.equal(beforeOwner.contentCompleted, false);
  assert.equal(beforeOwner.submittedAt, null);
  for (const key of ['submittedResponse', 'activeRoundId', 'instructorVisibleResult', 'learnerVisibleResult']) assert.equal(execution[key], null);
  assert.equal(objects(execution.history).length, 0);
  // Replay the actual visible UI intent, then interrupt its authenticated HTTP
  // request only after the real server-owned worker/browser has been observed.
  const body = JSON.stringify({ response: dispatch.response, idempotencyKey: dispatch.key });
  const cancelled = await observeCoreRequestCancellation(worker.scriptPath, async signal => {
    const response = await fetch(`${learner.api.baseUrl}${path}/submit`, {
      method: 'POST', redirect: 'error', signal,
      headers: { Authorization: `Bearer ${text(learner.api.token)}`, 'X-Tenant-Id': text(learner.api.tenantId), 'Content-Type': 'application/json' },
      body,
    });
    await response.text();
  });
  assert.ok(isDeepStrictEqual(await request(owner.api, path), beforeOwner), 'Official cancellation changed the instructor academic snapshot.');
  assert.ok(isDeepStrictEqual(await request(learner.api, path), beforeLearner), 'Official cancellation changed the learner academic snapshot.');
  await expect(student.page.getByRole('button', { name: 'Retry submission', exact: true })).toBeEnabled();
  await expect(student.page.getByRole('status').filter({ hasText: 'Submission not confirmed.' })).toBeVisible();
  await expect(student.page.getByRole('status').filter({ hasText: 'Submission received.' })).toHaveCount(0);
  await assertRenderedEditorSource(student.page, surface.locator('.monaco-editor'), coreCodingSubmissionSource(lesson.family, 'correct'));
  return { family: lesson.family, observedContext: text(execution.context), transport: 'authorized-runtime-submit-http', ...cancelled,
    instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, frozenIdentityUnchanged: true,
    noResultBeforeOrAfterCancellation: true, attemptCount: 1, roundCount: 0, retryVisible: true,
    editorPreserved: true, sameResponseAndKey: true };
}

async function observeCoreAccess<T extends CodingAccessEvidence['actor'] | 'other-tenant'>(
  owner: Persona, subject: Persona, actors: readonly { actor: T; persona: Persona }[],
  courseId: string, enrollmentId: string, lesson: Lesson, submissionId: string, secret: string,
): Promise<(Omit<CodingAccessEvidence, 'actor'> & { actor: T; queueSnapshotUnchanged: true })[]> {
  const path = `/v1/assessments/runtime-submissions/${submissionId}`;
  const beforeOwner = await request(owner.api, path);
  const beforeLearner = await request(subject.api, path);
  const queuePath = `/v1/assessments/${lesson.assessmentId}/grading-queue`;
  const beforeQueue = await request(owner.api, queuePath);
  const execution = record(record(beforeOwner).execution);
  const response = execution.submittedResponse;
  assert.ok(response && text(execution.activeRoundId), 'Access probes require a known submitted response and round.');
  const evidence: (Omit<CodingAccessEvidence, 'actor'> & { actor: T; queueSnapshotUnchanged: true })[] = [];
  for (const { actor, persona } of actors) {
    if (actor === 'other-tenant') assert.notEqual(persona.api.tenantId, owner.api.tenantId, 'The other-tenant probe cannot use the course tenant.');
    else assert.equal(persona.api.tenantId, owner.api.tenantId, 'The current access subset requires real same-tenant personas.');
    if (actor === 'other-tenant') assert.equal(persona.userId, subject.userId, 'The tenant contrast must retain the originally authorized learner.');
    else assert.notEqual(persona.userId, subject.userId, 'A foreign-submission probe needs a different learner.');
    const operations: Readonly<Record<CodingAccessEvidence['operation'], { readonly method: 'GET' | 'POST'; readonly path: string; readonly body?: unknown }>> = {
      'private-definition': { method: 'GET', path: `/v1/courses/${courseId}/content/${lesson.id}/coding-assignment/full` },
      'foreign-runtime': { method: 'GET', path },
      'foreign-start': { method: 'POST', path: `/v1/assessments/${lesson.assessmentId}/runtime-submissions/individual`,
        body: { enrollmentId, idempotencyKey: randomUUID() } },
      'foreign-submit': { method: 'POST', path: `${path}/submit`, body: { response, idempotencyKey: randomUUID() } },
      'grading-queue': { method: 'GET', path: `/v1/assessments/${lesson.assessmentId}/grading-queue` },
      'instructor-review': { method: 'POST', path: `${path}/instructor-review`, body: { resolution: {
        schemaVersion: 1, items: [{ itemId: 'code', score: 0, feedback: 'Unauthorized review probe.' }],
      }, idempotencyKey: randomUUID() } },
      release: { method: 'POST', path: `${path}/release`, body: { expectedRoundId: execution.activeRoundId,
        expectedSubmissionVersion: record(beforeOwner).version, idempotencyKey: randomUUID(), reason: 'Unauthorized release probe.' } },
    };
    for (const operation of CODING_ACCESS_OPERATIONS) {
      const probe = operations[operation];
      const body = probe.body;
      const denied: Response = await fetch(`${persona.api.baseUrl}${probe.path}`, {
        method: probe.method, redirect: 'error', signal: AbortSignal.timeout(30_000),
        headers: { Authorization: `Bearer ${text(persona.api.token)}`, 'X-Tenant-Id': text(persona.api.tenantId),
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      const deniedBody = await denied.text();
      assert.equal(denied.status, 403, `${lesson.family} ${actor} ${operation} must fail authorization, not binding or infrastructure.`);
      const problem = deniedBody.trim() ? record(JSON.parse(deniedBody)) : {};
      assert.ok(!deniedBody.includes(secret) && !deniedBody.includes('teacher-notes.txt') &&
        !['execution', 'submittedResponse', 'instructorVisibleContent', 'instructorVisibleResult', 'learnerVisibleResult', 'accessToken', 'files'].some(key => key in problem),
      'A denied operation disclosed protected code, results or credentials.');
      assert.deepEqual(await request(owner.api, path), beforeOwner, 'An unauthorized operation mutated the instructor snapshot.');
      assert.deepEqual(await request(subject.api, path), beforeLearner, 'An unauthorized operation mutated the learner snapshot.');
      assert.deepEqual(await request(owner.api, queuePath), beforeQueue, 'An unauthorized operation mutated the grading queue.');
      evidence.push({ family: lesson.family, actor, operation, status: denied.status, redactedDenial: true,
        instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, queueSnapshotUnchanged: true });
    }
  }
  return evidence;
}

async function observeSameTenantAuthoring(
  environment: LearnerHostEnvironment, owner: Persona, persona: Persona, actor: CodingAuthoringAccessEvidence['actor'],
  phase: CodingAuthoringAccessEvidence['phase'], courseId: string, flow: SubmittedCoreFlow, secret: string,
): Promise<CodingAuthoringAccessEvidence> {
  const active = await renewMember(environment, persona);
  const teacher = await renewMember(environment, owner);
  assert.equal(active.api.tenantId, teacher.api.tenantId);
  assert.notEqual(active.userId, teacher.userId);
  const claims = record(JSON.parse(Buffer.from(text(text(active.api.token).split('.')[1]), 'base64url').toString('utf8')));
  const rawRole = claims.role ?? claims.roles ?? claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
  const roles: readonly unknown[] = Array.isArray(rawRole) ? rawRole : [rawRole];
  assert.ok(roles.includes('Member') && !roles.some(role => typeof role === 'string' && /admin|owner/i.test(role)));
  const positiveRead = async (path: string): Promise<Record<string, unknown>> => {
    const response = await fetch(`${active.api.baseUrl}${path}`, { redirect: 'error', signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${text(active.api.token)}`, 'X-Tenant-Id': text(active.api.tenantId) } });
    assert.equal(response.status, 200, 'The access actor must have an actual successful positive control.');
    return record(await response.json());
  };
  const membership = await positiveRead(`/v1/users/${active.userId}/memberships`);
  const ownTenant = objects(membership.memberships).filter(row => row.tenantId === active.api.tenantId);
  assert.equal(ownTenant.length, 1);
  assert.equal(ownTenant[0]?.role, 'Member');
  assert.equal(ownTenant[0]?.isActive, true);
  const content = `/v1/courses/${courseId}/content/${flow.lesson.id}`;
  const capabilities = await positiveRead(`/v1/courses/${courseId}/access/capabilities`);
  assert.equal(capabilities.courseId, courseId);
  assert.equal(capabilities.courseExists, true);
  assert.equal(capabilities.isTenantMember, true);
  for (const key of ['isOwner', 'canEdit', 'canPublish', 'canReviewAsStaff', 'canAccessWorkspace']) assert.equal(capabilities[key], false);
  assert.equal(capabilities.hasActiveEnrollment, actor === 'independent-learner');
  assert.equal(capabilities.canLearn, actor === 'independent-learner');
  const path = `${content}/authoring`;
  const draft = record(await request(teacher.api, path));
  const definition = await request(teacher.api, `${content}/coding-assignment/full`);
  const runtimePath = `/v1/assessments/runtime-submissions/${flow.submissionId}`;
  const queuePath = `/v1/assessments/${flow.lesson.assessmentId}/grading-queue`;
  const runtime = await request(teacher.api, runtimePath);
  const queue = await request(teacher.api, queuePath);
  const result = record(record(runtime).execution).learnerVisibleResult;
  assert.equal(result !== null && result !== undefined, phase === 'after-release', 'Access phase must observe actual result withholding/release.');
  const probes = {
    'read-draft': { method: 'GET', path, body: undefined },
    'edit-draft': { method: 'PUT', path, body: { revision: draft.revision, payload: draft.payload } },
    publish: { method: 'POST', path: `${path}/publish`, body: { revision: draft.revision } },
  } as const;
  const authoring: CodingAuthoringAccessEvidence['authoring'][number][] = [];
  for (const operation of CODING_TENANT_AUTHORING_OPERATIONS) {
    const probe = probes[operation];
    const denied = await fetch(`${active.api.baseUrl}${probe.path}`, { method: probe.method, redirect: 'error', signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${text(active.api.token)}`, 'X-Tenant-Id': text(active.api.tenantId),
        ...(probe.body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      ...(probe.body === undefined ? {} : { body: JSON.stringify(probe.body) }),
    });
    const body = await denied.text();
    assert.equal(denied.status, 403, 'Same-tenant authoring must deny a valid request, not fail binding or infrastructure.');
    const problem = body.trim() ? record(JSON.parse(body)) : {};
    assert.ok(!body.includes(secret) && !body.includes('teacher-notes.txt') &&
      !['payload', 'definition', 'execution', 'data', 'files', 'validationSolutions', 'tests', 'accessToken'].some(key => key in problem),
    'Same-tenant authoring disclosed protected material.');
    assert.ok(isDeepStrictEqual(await request(teacher.api, path), draft), 'Same-tenant authoring changed the owner draft.');
    assert.ok(isDeepStrictEqual(await request(teacher.api, `${content}/coding-assignment/full`), definition), 'Same-tenant authoring changed the published definition.');
    assert.ok(isDeepStrictEqual(await request(teacher.api, runtimePath), runtime), 'Same-tenant authoring changed the academic snapshot.');
    assert.ok(isDeepStrictEqual(await request(teacher.api, queuePath), queue), 'Same-tenant authoring changed the grading queue.');
    authoring.push({ operation, status: denied.status, redactedDenial: true, authoringUnchanged: true, academicSnapshotsUnchanged: true });
  }
  return { family: flow.lesson.family, actor, phase, role: 'Member', sameActorAndTenant: true, independentOfOwner: true,
    membershipStatus: 200, capabilityStatus: 200, learningAllowed: actor === 'independent-learner', noStaffGrants: true,
    resultPhaseVerified: true, authoring };
}

async function observeSameTenantAccess(
  browser: Browser, environment: LearnerHostEnvironment, owner: Persona, outsider: Persona,
  target: SubmittedCoreFlow, independent: { persona: Persona }, courseId: string, slug: string, membershipId: string,
  secret: string, report: CoreHostReport, pages: OwnedPage[], capture: (page: Page, name: string) => Promise<void>,
  phase: CodingAuthoringAccessEvidence['phase'],
): Promise<{ access: CodingAccessEvidence[]; ui: CodingAccessUiEvidence[] }> {
  const lesson = target.lesson;
  const access = await observeCoreAccess(await renewMember(environment, owner), await renewMember(environment, target.persona), [
    { actor: 'outsider', persona: await renewMember(environment, outsider) },
    { actor: 'independent-learner', persona: await renewMember(environment, independent.persona) },
  ], courseId, membershipId, lesson, target.submissionId, secret);
  const ui: CodingAccessUiEvidence[] = [];
  const snapshotOwner = await renewMember(environment, owner);
  const snapshotLearner = await renewMember(environment, target.persona);
  const runtimePath = `/v1/assessments/runtime-submissions/${target.submissionId}`;
  const queuePath = `/v1/assessments/${lesson.assessmentId}/grading-queue`;
  const ownerBefore = await request(snapshotOwner.api, runtimePath);
  const learnerBefore = await request(snapshotLearner.api, runtimePath);
  const queueBefore = await request(snapshotOwner.api, queuePath);
  const course = `/workspace/learning/courses/${slug}/assessments/${lesson.assessmentId}`;
  const paths: Readonly<Record<CodingAccessUiEvidence['route'], string>> = {
    activity: `/learn/courses/${slug}/activities/assessment-${lesson.assessmentId}`,
    'private-definition': `${course}/coding-definition`, 'submission-list': `${course}/submissions`,
    'grading-redirect': `${course}/submissions/${target.submissionId}/grade`,
    speedgrader: `/speedgrader/assessments/${lesson.assessmentId}?course=${encodeURIComponent(slug)}&submission=${target.submissionId}`,
  };
  for (const { actor, persona } of [{ actor: 'outsider', persona: outsider }, { actor: 'independent-learner', persona: independent.persona }] as const) {
    const active = await renewMember(environment, persona);
    assert.equal(active.api.tenantId, snapshotOwner.api.tenantId);
    assert.notEqual(active.userId, target.persona.userId);
    const routes = actor === 'outsider' ? ['activity', ...CODING_ACCESS_UI_ROUTES] as const : CODING_ACCESS_UI_ROUTES;
    for (const locale of CODING_NAVIGATION_LOCALES) for (const route of routes) {
      console.log(`[coding-official-host] ui-denial ${lesson.family} ${actor} ${phase} ${locale} ${route}`);
      const denied = await openPage(browser, environment, active, secret, report, true, pages);
      try {
        const workerCount = report.runtimeWorkerUrls.length;
        const observed = await observeCodingUiDenial(denied.page, { origin: environment.webBaseUrl, locale,
          path: paths[route], enrollment: route === 'activity', privateMarkers: [secret, 'teacher-notes.txt'] });
        await drained(denied);
        assert.equal(denied.workers.size, 0, 'Denied UI must not start a runtime worker.');
        assert.equal(report.runtimeWorkerUrls.length, workerCount, 'Denied UI started a runtime worker.');
        assert.deepEqual(await request(snapshotOwner.api, runtimePath), ownerBefore, 'Denied UI mutated the instructor snapshot.');
        assert.deepEqual(await request(snapshotLearner.api, runtimePath), learnerBefore, 'Denied UI mutated the learner snapshot.');
        assert.deepEqual(await request(snapshotOwner.api, queuePath), queueBefore, 'Denied UI mutated the grading queue.');
        ui.push({ family: lesson.family, locale, actor, route, ...observed, noRuntimeWorkers: true, academicSnapshotsUnchanged: true });
        await capture(denied.page, `${lesson.family}-${actor}-${phase}-${locale}-${route}-denied`);
      } finally { await closePage(denied); }
    }
    report.authoringAccess.push(await observeSameTenantAuthoring(environment, owner, persona, actor, phase, courseId, target, secret));
  }
  return { access, ui };
}

async function otherTenantIdentity(environment: LearnerHostEnvironment, original: Persona, tenantId: string, membershipId: string): Promise<{
  readonly foreign: Persona; readonly positiveApiStatus: number;
}> {
  const identity = record(await request({ baseUrl: environment.apiBaseUrl }, '/v1/auth/sign-in', 'POST', {
    email: original.email, password: original.password, tenantId,
  }));
  const foreign = memberIdentity(environment, identity, original.email, original.password);
  assert.equal(foreign.userId, original.userId);
  assert.equal(foreign.api.tenantId, tenantId);
  assert.notEqual(foreign.api.tenantId, original.api.tenantId);
  const claims = record(JSON.parse(Buffer.from(text(text(foreign.api.token).split('.')[1]), 'base64url').toString('utf8')));
  assert.equal(claims.tenant_id, tenantId, 'The actual JWT must name the independent tenant.');
  const rawRoles = claims.role ?? claims.roles ?? claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
  const roles: readonly unknown[] = Array.isArray(rawRoles) ? rawRoles : [rawRoles];
  assert.ok(!roles.includes('Owner'), 'A tenant Owner cannot substitute for the other-tenant Member.');
  const positive = await fetch(`${foreign.api.baseUrl}/v1/users/${foreign.userId}/memberships`, {
    redirect: 'error', signal: AbortSignal.timeout(30_000),
    headers: { Authorization: `Bearer ${text(foreign.api.token)}`, 'X-Tenant-Id': text(foreign.api.tenantId) },
  });
  assert.equal(positive.status, 200, 'The foreign session must have actual successful own-membership access.');
  const membership = objects(record(await positive.json()).memberships).filter(value => value.tenantId === tenantId);
  assert.equal(membership.length, 1);
  assert.equal(membership[0]?.membershipId, membershipId);
  assert.equal(membership[0]?.role, 'Member');
  assert.equal(membership[0]?.isActive, true);
  assert.equal(membership[0]?.tenantIsActive, true);
  return { foreign, positiveApiStatus: positive.status };
}

async function observeOtherTenantProtectedAccess(
  browser: Browser, environment: LearnerHostEnvironment, owner: Persona, original: Persona, foreign: Persona,
  courseId: string, slug: string, enrollmentId: string, lesson: Lesson, submissionId: string, secret: string,
  report: CoreHostReport, pages: OwnedPage[], capture: (page: Page, name: string) => Promise<void>,
  phase: 'before-release' | 'after-release', feedback?: string,
): Promise<Pick<CodingOtherTenantAccessEvidence, 'learnerDefinition' | 'api' | 'ui' | 'authoring'>> {
  const runtimePath = `/v1/assessments/runtime-submissions/${submissionId}`;
  const queuePath = `/v1/assessments/${lesson.assessmentId}/grading-queue`;
  const beforeOwner = await request(owner.api, runtimePath);
  const beforeLearner = await request(original.api, runtimePath);
  const beforeQueue = await request(owner.api, queuePath);
  const contentPath = `/v1/courses/${courseId}/content/${lesson.id}`;
  const authoringPath = `${contentPath}/authoring`;
  const beforeAuthoring = record(await request(owner.api, authoringPath));
  const beforeDefinition = await request(owner.api, `${contentPath}/coding-assignment/full`);
  const unchanged = async () => {
    const activeOwner = await renewMember(environment, owner);
    const activeLearner = await renewMember(environment, original);
    assert.deepEqual(await request(activeOwner.api, runtimePath), beforeOwner, 'Other-tenant access changed the instructor snapshot.');
    assert.deepEqual(await request(activeLearner.api, runtimePath), beforeLearner, 'Other-tenant access changed the learner snapshot.');
    assert.deepEqual(await request(activeOwner.api, queuePath), beforeQueue, 'Other-tenant access changed the grading queue.');
  };
  const definitionApi = (await renewMember(environment, foreign)).api;
  const definition = await fetch(`${definitionApi.baseUrl}/v1/courses/${courseId}/content/${lesson.id}/coding-assignment`, {
    redirect: 'error', signal: AbortSignal.timeout(30_000),
    headers: { Authorization: `Bearer ${text(definitionApi.token)}`, 'X-Tenant-Id': text(definitionApi.tenantId) },
  });
  const body = await definition.text();
  assert.equal(definition.status, 403, 'Other-tenant learner definition must fail authorization.');
  const problem = body.trim() ? record(JSON.parse(body)) : {};
  assert.ok(!body.includes(secret) && !body.includes('teacher-notes.txt') && (!feedback || !body.includes(feedback)) &&
    !['execution', 'submittedResponse', 'learnerVisibleContent', 'instructorVisibleContent', 'instructorVisibleResult', 'learnerVisibleResult', 'files', 'accessToken'].some(key => key in problem),
  'Other-tenant learner definition disclosed protected work or results.');
  await unchanged();
  const denials = await observeCoreAccess(await renewMember(environment, owner), await renewMember(environment, original),
    [{ actor: 'other-tenant', persona: await renewMember(environment, foreign) }], courseId, enrollmentId, lesson, submissionId, secret);
  const authoring: CodingOtherTenantAccessEvidence['authoring'][number][] = [];
  const authoringProbes = {
    'read-draft': { method: 'GET', path: authoringPath, body: undefined },
    'edit-draft': { method: 'PUT', path: authoringPath, body: { revision: beforeAuthoring.revision, payload: beforeAuthoring.payload } },
    publish: { method: 'POST', path: `${authoringPath}/publish`, body: { revision: beforeAuthoring.revision } },
  } as const;
  for (const operation of CODING_TENANT_AUTHORING_OPERATIONS) {
    const actor = await renewMember(environment, foreign);
    assert.equal(actor.userId, original.userId);
    assert.equal(actor.api.tenantId, foreign.api.tenantId);
    const probe = authoringProbes[operation];
    const denied = await fetch(`${actor.api.baseUrl}${probe.path}`, {
      method: probe.method, redirect: 'error', signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${text(actor.api.token)}`, 'X-Tenant-Id': text(actor.api.tenantId),
        ...(probe.body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      ...(probe.body === undefined ? {} : { body: JSON.stringify(probe.body) }),
    });
    const body = await denied.text();
    assert.equal(denied.status, 403, 'Other-tenant authoring must deny a valid request, not fail binding or infrastructure.');
    const problem = body.trim() ? record(JSON.parse(body)) : {};
    assert.ok(!body.includes(secret) && !body.includes('teacher-notes.txt') && (!feedback || !body.includes(feedback)) &&
      !['payload', 'definition', 'data', 'files', 'validationSolutions', 'tests', 'execution', 'accessToken'].some(key => key in problem),
    'Other-tenant authoring disclosed protected material.');
    const activeOwner = await renewMember(environment, owner);
    assert.ok(isDeepStrictEqual(await request(activeOwner.api, authoringPath), beforeAuthoring), 'Other-tenant authoring changed the owner draft.');
    assert.ok(isDeepStrictEqual(await request(activeOwner.api, `${contentPath}/coding-assignment/full`), beforeDefinition), 'Other-tenant authoring changed the published definition.');
    await unchanged();
    authoring.push({ operation, status: denied.status, redactedDenial: true, authoringUnchanged: true, academicSnapshotsUnchanged: true });
  }
  const staff = `/workspace/learning/courses/${slug}/assessments/${lesson.assessmentId}`;
  const paths = {
    activity: `/learn/courses/${slug}/activities/assessment-${lesson.assessmentId}`,
    'private-definition': `${staff}/coding-definition`, 'submission-list': `${staff}/submissions`,
    'grading-redirect': `${staff}/submissions/${submissionId}/grade`,
    speedgrader: `/speedgrader/assessments/${lesson.assessmentId}?course=${encodeURIComponent(slug)}&submission=${submissionId}`,
  };
  const ui: CodingOtherTenantAccessEvidence['ui'][number][] = [];
  for (const locale of CODING_NAVIGATION_LOCALES) {
    for (const route of ['activity', ...CODING_ACCESS_UI_ROUTES] as const) {
      console.log(`[coding-official-host] other-tenant ${phase} ${lesson.family} ${locale} ${route}`);
      const active = await renewMember(environment, foreign);
      const denied = await openPage(browser, environment, active, secret, report, true, pages);
      try {
        const workerCount = report.runtimeWorkerUrls.length;
        const observed = await observeCodingUiDenial(denied.page, { origin: environment.webBaseUrl, locale,
          path: paths[route], enrollment: route === 'activity', privateMarkers: [secret, 'teacher-notes.txt', ...(feedback ? [feedback] : [])] });
        await drained(denied);
        assert.equal(denied.workers.size, 0);
        assert.equal(report.runtimeWorkerUrls.length, workerCount, 'Other-tenant UI started a runtime worker.');
        await unchanged();
        ui.push({ locale, route, ...observed, noRuntimeWorkers: true, academicSnapshotsUnchanged: true });
        await capture(denied.page, `${lesson.family}-other-tenant-${phase}-${locale}-${route}-denied`);
      } finally { await closePage(denied); }
    }
  }
  return { learnerDefinition: { status: definition.status, redactedDenial: true, academicSnapshotsUnchanged: true }, ui, authoring,
    api: denials.map(({ operation, status, redactedDenial, instructorSnapshotUnchanged, learnerSnapshotUnchanged, queueSnapshotUnchanged }) =>
      ({ operation, status, redactedDenial, instructorSnapshotUnchanged, learnerSnapshotUnchanged, queueSnapshotUnchanged })),
  };
}

async function observeInactiveEnrollment(
  browser: Browser, environment: LearnerHostEnvironment, owner: Persona, learner: Persona,
  courseId: string, slug: string, enrollmentId: string, membershipId: string,
  flows: readonly SubmittedCoreFlow[], secret: string, report: CoreHostReport, pages: OwnedPage[],
  capture: (page: Page, name: string) => Promise<void>,
  phase: CodingAuthoringAccessEvidence['phase'] = 'before-release',
): Promise<CodingInactiveEnrollmentEvidence[]> {
  assert.equal(owner.api.tenantId, learner.api.tenantId);
  assert.notEqual(owner.userId, learner.userId);
  const enrollmentPath = `/api/learning/enrollments/${enrollmentId}`;
  const coursePath = `/v1/courses/${courseId}`;
  const membershipPath = `${coursePath}/users/${learner.userId}`;
  const capabilitiesPath = `${coursePath}/access/capabilities`;
  const ownerApi = async () => (await renewMember(environment, owner)).api;
  const learnerApi = async () => (await renewMember(environment, learner)).api;
  const assertEnrollment = async (status: 'Active' | 'Paused') => {
    const enrollment = record(await request(await learnerApi(), enrollmentPath));
    assert.equal(enrollment.id, enrollmentId);
    assert.equal(enrollment.courseId, courseId);
    assert.equal(enrollment.userId, learner.userId);
    assert.equal(enrollment.status, status);
  };
  const assertCapabilities = async (active: boolean) => {
    const capabilities = record(await request(await learnerApi(), capabilitiesPath));
    assert.equal(capabilities.courseId, courseId);
    assert.equal(capabilities.courseExists, true);
    assert.equal(capabilities.isTenantMember, true);
    assert.equal(capabilities.hasActiveEnrollment, active);
    assert.equal(capabilities.canLearn, active);
    for (const field of ['isOwner', 'canEdit', 'canPublish', 'canReviewAsStaff', 'canAccessWorkspace']) assert.equal(capabilities[field], false);
  };
  await assertEnrollment('Active');
  await assertCapabilities(true);
  assert.equal(resolveLearnerHostMembership(await request(await learnerApi(), `${coursePath}/me/progress`), { courseId, userId: learner.userId }), membershipId);
  const targets = [];
  for (const family of ['function', 'standard-io'] as const) {
    const flow = flows.find(flow => flow.persona.userId === learner.userId && flow.lesson.family === family);
    assert.ok(flow, 'Inactive probes require both known submissions from the recorded learner.');
    const runtimePath = `/v1/assessments/runtime-submissions/${flow.submissionId}`;
    const queuePath = `/v1/assessments/${flow.lesson.assessmentId}/grading-queue`;
    const ownerBefore = await request(await ownerApi(), runtimePath);
    const learnerBefore = await request(await learnerApi(), runtimePath);
    const queueBefore = await request(await ownerApi(), queuePath);
    targets.push({ flow, runtimePath, queuePath, ownerBefore, learnerBefore, queueBefore });
  }
  const evidence: CodingInactiveEnrollmentEvidence[] = [];
  const failures: unknown[] = [];
  try {
    // These two existing public contracts are independent sources of Learn.
    await request(await learnerApi(), `${enrollmentPath}/status/Paused`, 'POST');
    await request(await ownerApi(), membershipPath, 'DELETE');
    await assertEnrollment('Paused');
    await assertCapabilities(false);
    const progressApi = await learnerApi();
    const progress = await fetch(`${progressApi.baseUrl}${coursePath}/me/progress`, {
      redirect: 'error', signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${text(progressApi.token)}`, 'X-Tenant-Id': text(progressApi.tenantId) },
    });
    await progress.text();
    assert.equal(progress.status, 404, 'The removed course membership must not return active course progress.');
    for (const { flow, runtimePath, queuePath, ownerBefore } of targets) {
      const { lesson, submissionId } = flow;
      report.authoringAccess.push(await observeSameTenantAuthoring(environment, owner, learner, 'inactive-learner', phase, courseId, flow, secret));
      const execution = record(record(ownerBefore).execution);
      const queueDuring = await request(await ownerApi(), queuePath);
      const unchanged = async () => {
        const api = await ownerApi();
        assert.deepEqual(await request(api, runtimePath), ownerBefore, 'Inactive access changed the frozen academic snapshot.');
        assert.deepEqual(await request(api, queuePath), queueDuring, 'Inactive access changed the grading queue.');
      };
      await unchanged();
      const operations: Readonly<Record<(typeof CODING_INACTIVE_ACCESS_OPERATIONS)[number], { readonly method: 'GET' | 'POST'; readonly path: string; readonly body?: unknown }>> = {
        'learner-definition': { method: 'GET', path: `${coursePath}/content/${lesson.id}/coding-assignment` },
        'private-definition': { method: 'GET', path: `${coursePath}/content/${lesson.id}/coding-assignment/full` },
        'own-runtime': { method: 'GET', path: runtimePath },
        'own-start': { method: 'POST', path: `/v1/assessments/${lesson.assessmentId}/runtime-submissions/individual`, body: { enrollmentId: membershipId, idempotencyKey: randomUUID() } },
        'own-submit': { method: 'POST', path: `${runtimePath}/submit`, body: { response: execution.submittedResponse, idempotencyKey: randomUUID() } },
        'grading-queue': { method: 'GET', path: queuePath },
        'instructor-review': { method: 'POST', path: `${runtimePath}/instructor-review`, body: { resolution: {
          schemaVersion: 1, items: [{ itemId: 'code', score: 0, feedback: 'Inactive enrollment probe.' }],
        }, idempotencyKey: randomUUID() } },
        release: { method: 'POST', path: `${runtimePath}/release`, body: { expectedRoundId: execution.activeRoundId,
          expectedSubmissionVersion: record(ownerBefore).version, idempotencyKey: randomUUID(), reason: 'Inactive enrollment probe.' } },
      };
      const api: CodingInactiveEnrollmentEvidence['api'][number][] = [];
      for (const operation of CODING_INACTIVE_ACCESS_OPERATIONS) {
        const probe = operations[operation];
        const apiSession = await learnerApi();
        const denied = await fetch(`${apiSession.baseUrl}${probe.path}`, {
          method: probe.method, redirect: 'error', signal: AbortSignal.timeout(30_000),
          headers: { Authorization: `Bearer ${text(apiSession.token)}`, 'X-Tenant-Id': text(apiSession.tenantId),
            ...(probe.body === undefined ? {} : { 'Content-Type': 'application/json' }) },
          ...(probe.body === undefined ? {} : { body: JSON.stringify(probe.body) }),
        });
        const body = await denied.text();
        assert.equal(denied.status, 403, `${lesson.family} inactive ${operation} must fail authorization.`);
        const problem = body.trim() ? record(JSON.parse(body)) : {};
        assert.ok(!body.includes(secret) && !body.includes('teacher-notes.txt') &&
          !['execution', 'submittedResponse', 'instructorVisibleContent', 'instructorVisibleResult', 'learnerVisibleResult', 'accessToken', 'files'].some(key => key in problem),
        'Inactive access disclosed protected material.');
        await unchanged();
        api.push({ operation, status: denied.status, redactedDenial: true, academicSnapshotsUnchanged: true });
      }
      const staff = `/workspace/learning/courses/${slug}/assessments/${lesson.assessmentId}`;
      const paths = {
        activity: `/learn/courses/${slug}/activities/assessment-${lesson.assessmentId}`,
        'private-definition': `${staff}/coding-definition`, 'submission-list': `${staff}/submissions`,
        'grading-redirect': `${staff}/submissions/${submissionId}/grade`,
        speedgrader: `/speedgrader/assessments/${lesson.assessmentId}?course=${encodeURIComponent(slug)}&submission=${submissionId}`,
      };
      const ui: CodingInactiveEnrollmentEvidence['ui'][number][] = [];
      const retained = await learnerApi();
      const retainedClaims = record(JSON.parse(Buffer.from(text(text(retained.token).split('.')[1]), 'base64url').toString('utf8')));
      assert.equal(typeof retainedClaims.exp, 'number');
      assert.equal(record(await request(retained, enrollmentPath)).status, 'Paused');
      for (const locale of CODING_NAVIGATION_LOCALES) {
        for (const route of ['activity', ...CODING_ACCESS_UI_ROUTES] as const) {
          console.log(`[coding-official-host] inactive-denial ${lesson.family} ${locale} ${route}`);
          const fresh = await renewMember(environment, learner);
          assert.equal(fresh.userId, learner.userId);
          assert.equal(fresh.api.tenantId, learner.api.tenantId);
          const denied = await openPage(browser, environment, fresh, secret, report, true, pages);
          try {
            const workerCount = report.runtimeWorkerUrls.length;
            const observed = await observeCodingUiDenial(denied.page, { origin: environment.webBaseUrl, locale,
              path: paths[route], enrollment: route === 'activity', privateMarkers: [secret, 'teacher-notes.txt'] });
            await drained(denied);
            assert.equal(denied.workers.size, 0);
            assert.equal(report.runtimeWorkerUrls.length, workerCount, 'Inactive UI started a runtime worker.');
            await unchanged();
            ui.push({ locale, route, ...observed, noRuntimeWorkers: true, academicSnapshotsUnchanged: true });
            await capture(denied.page, `${lesson.family}-inactive-${phase}-${locale}-${route}-denied`);
          } finally { await closePage(denied); }
        }
      }
      // Browser logins can evict an older API session under the normal session
      // limit. This diagnostic is not one of the required permission denials.
      const retainedResponse = await fetch(`${retained.baseUrl}${enrollmentPath}`, {
        redirect: 'error', signal: AbortSignal.timeout(30_000),
        headers: { Authorization: `Bearer ${text(retained.token)}`, 'X-Tenant-Id': text(retained.tenantId) },
      });
      await retainedResponse.text();
      assert.ok(retainedResponse.status === 200 || retainedResponse.status === 401);
      const renewed = await learnerApi();
      const renewedResponse = await fetch(`${renewed.baseUrl}${enrollmentPath}`, {
        redirect: 'error', signal: AbortSignal.timeout(30_000),
        headers: { Authorization: `Bearer ${text(renewed.token)}`, 'X-Tenant-Id': text(renewed.tenantId) },
      });
      assert.equal(renewedResponse.status, 200);
      const renewedEnrollment = record(await renewedResponse.json());
      assert.equal(renewedEnrollment.id, enrollmentId);
      assert.equal(renewedEnrollment.userId, learner.userId);
      assert.equal(renewedEnrollment.courseId, courseId);
      assert.equal(renewedEnrollment.status, 'Paused');
      report.apiSessionObservations.push({ family: lesson.family, retainedStatus: retainedResponse.status,
        retainedTokenUnexpired: Number(retainedClaims.exp) * 1000 > Date.now(), renewedStatus: renewedResponse.status, sameActorAndTenant: true });
      evidence.push({ family: lesson.family, sameActorAndTenant: true, activeBefore: true, canonicalPaused: true,
        courseMembershipRemoved: true, learningCapabilityDenied: true, restoredActive: false,
        membershipIdentityPreserved: false, academicSnapshotsUnchanged: true, api, ui });
    }
  } catch (error) {
    report.errors.push(`Inactive enrollment proof: ${error instanceof Error ? error.message : 'Unknown failure.'}`);
    failures.push(error);
  }
  try {
    const errors: unknown[] = [];
    for (const restore of [
      async () => request((await renewMember(environment, owner)).api, membershipPath, 'POST'),
      async () => request((await renewMember(environment, learner)).api, `${enrollmentPath}/status/Active`, 'POST'),
    ]) {
      try { await restore(); }
      catch (error) { errors.push(error); report.cleanupErrors.push(`Inactive enrollment restoration: ${error instanceof Error ? error.message : 'Unknown failure.'}`); }
    }
    if (errors.length) throw new AggregateError(errors, 'Owned inactive enrollment restoration failed.');
    await assertEnrollment('Active');
    await assertCapabilities(true);
    assert.equal(resolveLearnerHostMembership(await request(await learnerApi(), `${coursePath}/me/progress`), { courseId, userId: learner.userId }), membershipId);
    for (const target of targets) {
      assert.deepEqual(await request(await ownerApi(), target.runtimePath), target.ownerBefore, 'Recovery changed the instructor academic snapshot.');
      assert.deepEqual(await request(await learnerApi(), target.runtimePath), target.learnerBefore, 'Recovery changed the learner academic snapshot.');
      assert.deepEqual(await request(await ownerApi(), target.queuePath), target.queueBefore, 'Recovery changed the grading queue.');
    }
  } catch (error) {
    report.cleanupErrors.push('The owned inactive enrollment restoration or its verification failed.');
    failures.push(error);
  }
  if (failures.length) throw new AggregateError(failures, 'The inactive enrollment proof or its owned restoration failed.');
  return evidence.map(entry => ({ ...entry, restoredActive: true, membershipIdentityPreserved: true }));
}

async function observeCoreResultRecovery(options: {
  readonly browser: Browser; readonly environment: LearnerHostEnvironment;
  readonly owner: Persona; readonly learner: Persona; readonly flow: SubmittedCoreFlow;
  readonly membershipId: string; readonly slug: string; readonly secret: string;
  readonly healthy: OwnedPage; readonly report: CoreHostReport; readonly pages: OwnedPage[];
  readonly feedback: string; readonly capture: (page: Page, name: string) => Promise<void>;
}): Promise<void> {
  const { browser, environment, owner, learner, flow, membershipId, slug, secret, healthy, report, pages, feedback, capture } = options;
  assert.equal(flow.answer, 'correct');
  const healthySurface = await readySolver(healthy);
  await expect(healthySurface.locator('.gg-coding-runtime-status')).toHaveText('Editor ready');
  const monacoUrl = selectCodingMonacoTransport(environment.webBaseUrl, await healthy.page.evaluate(() =>
    performance.getEntriesByType('resource').map(entry => entry.name)));
  const destination = `${environment.webBaseUrl}/learn/courses/${slug}/activities/assessment-${flow.lesson.assessmentId}`;
  const runtimePath = `/v1/assessments/runtime-submissions/${flow.submissionId}`;
  const queuePath = `/v1/assessments/${flow.lesson.assessmentId}/grading-queue`;
  const beforeOwner = await request(owner.api, runtimePath);
  const beforeLearner = await request(learner.api, runtimePath);
  const beforeQueue = await request(owner.api, queuePath);
  const source = coreCodingSubmissionSource(flow.lesson.family, 'correct');
  const assertSnapshots = async (currentLearner: Persona) => {
    assert.ok(isDeepStrictEqual(await request(owner.api, runtimePath), beforeOwner), 'Released result recovery changed the instructor runtime.');
    assert.ok(isDeepStrictEqual(await request(currentLearner.api, runtimePath), beforeLearner), 'Released result recovery changed the learner runtime.');
    assert.ok(isDeepStrictEqual(await request(owner.api, queuePath), beforeQueue), 'Released result recovery changed the grading queue.');
  };
  for (const fault of CODING_RESULT_RECOVERY_FAULTS) for (const theme of ['light', 'dark'] as const) {
    console.log(`[coding-official-host] released-recovery ${flow.lesson.family} ${fault} ${theme}`);
    const currentLearner = await renewMember(environment, learner);
    const owned = await openPage(browser, environment, currentLearner, secret, report, true, pages);
    const page = owned.page;
    const target = fault === 'editor-module' ? monacoUrl : `${environment.webBaseUrl}/emception/manifest.json`;
    const failed: string[] = [];
    const writes: import('playwright/test').Request[] = [];
    const observeFailure = (request: import('playwright/test').Request) => {
      if (request.url() === target) failed.push(request.failure()?.errorText ?? 'missing network failure');
    };
    const observeRequest = (request: import('playwright/test').Request) => {
      if ([environment.webBaseUrl, environment.apiBaseUrl].some(origin => new URL(origin).origin === new URL(request.url()).origin) &&
          !['GET', 'HEAD', 'OPTIONS'].includes(request.method())) writes.push(request);
    };
    const surface = page.locator('[data-coding-mode="learner"]');
    const assertResult = async () => {
      const result = page.getByRole('status').filter({ hasText: 'Submission received.' });
      await expect(result).toBeVisible();
      await expect(result).toContainText('Score: 100 / 100');
      await expect(result).toContainText(feedback);
      await expect(page.getByRole('button', { name: 'Submit', exact: true })).toBeDisabled();
      await expect(surface.getByTestId('test-results-panel')).toHaveCount(0);
      await expect(page.getByTestId('public-test-estimate-banner')).toHaveCount(0);
      await expect(page.getByTestId('public-test-estimate-unavailable')).toHaveCount(0);
    };
    try {
      // Persist the supported theme before the isolated no-academic-write interval.
      await page.goto(`${environment.webBaseUrl}/learn`, { waitUntil: 'load' });
      await selectCodingHostTheme(page, theme);
      page.on('requestfailed', observeFailure);
      page.on('request', observeRequest);
      let failureContrast = 0;
      await observeCodingRoute(page, target, async route => {
        assert.equal(route.request().method(), 'GET', 'The controlled fault must intercept only the selected asset GET.');
        await route.abort('connectionrefused');
      }, async () => {
        await page.goto(destination, { waitUntil: 'load' });
        await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(theme === 'dark');
        await assertResult();
        if (fault === 'editor-module') {
          await expect(surface.locator('.gg-coding-runtime-status')).toHaveText('Editor unavailable');
          await view(surface, 'Code');
          await expect(surface.getByRole('alert')).toHaveText('Code editor could not load. Your files are retained.');
          const retained = surface.getByRole('textbox', { name: 'Retained source code', exact: true });
          await expect(retained).toHaveValue(source);
          await expect(retained).toHaveJSProperty('readOnly', true);
          await expect(surface.locator('.monaco-editor')).toHaveCount(0);
        } else {
          await readySolver(owned);
          await view(surface, 'Code');
          await assertRenderedEditorSource(page, surface.locator('.monaco-editor'), source);
          await surface.locator('.monaco-editor .view-lines').click();
          await page.keyboard.insertText('RELEASED_READ_ONLY_PROBE');
          await assertRenderedEditorSource(page, surface.locator('.monaco-editor'), source);
          await surface.getByRole('button', { name: 'Run public tests', exact: true }).click();
          await expect(surface.locator('[aria-label="Coding preview results"]').getByRole('alert'))
            .toHaveText('Coding runtime acquisition failed: runtime-unavailable.');
          await view(surface, 'Code');
          await assertRenderedEditorSource(page, surface.locator('.monaco-editor'), source);
          await view(surface, 'Results');
        }
        const alert = fault === 'editor-module' ? surface.getByRole('alert')
          : surface.locator('[aria-label="Coding preview results"]').getByRole('alert');
        failureContrast = await observeCodingTextContrast(alert);
        await capture(page, `${flow.lesson.family}-released-${fault}-${theme}-failed`);
        console.log(`[coding-official-host] failure-contrast ${flow.lesson.family} ${fault} ${theme}: ${failureContrast}`);
        assert.ok(failureContrast >= 4.5, 'The required client failure message must reach actual 4.5:1 text contrast.');
        // The installed Turbopack loader retries one failed script load; manifest fetches do not.
        assert.deepEqual(failed, Array.from({ length: fault === 'editor-module' ? 2 : 1 }, () => 'net::ERR_CONNECTION_REFUSED'));
        await assertResult();
        await assertSnapshots(currentLearner);
        await drained(owned);
      });
      await page.reload({ waitUntil: 'load' });
      await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(theme === 'dark');
      await readySolver(owned);
      await expect(surface.locator('.gg-coding-runtime-status')).toHaveText('Editor ready');
      await view(surface, 'Code');
      await assertRenderedEditorSource(page, surface.locator('.monaco-editor'), source);
      await assertResult();
      await assertSnapshots(currentLearner);
      await drained(owned);
      // Only the existing idempotent start/read is allowed during each navigation.
      assert.ok(writes.length >= 2, 'Both result navigations must observe the real runtime start/read.');
      for (const incoming of writes) {
        const raw: unknown = incoming.postDataJSON();
        assert.ok(incoming.method() === 'POST' && incoming.headers()['next-action'] &&
          new URL(incoming.url()).pathname === new URL(destination).pathname && Array.isArray(raw) && raw.length === 3 &&
          raw[0] === flow.lesson.assessmentId && raw[1] === membershipId && typeof raw[2] === 'string' &&
          /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(raw[2]),
        'Released result recovery sent an unexpected mutating browser request.');
      }
      await capture(page, `${flow.lesson.family}-released-${fault}-${theme}-reloaded`);
      report.resultRecovery.push({ family: flow.lesson.family, fault, transport: 'network-aborted', requestsFailed: failed.length,
        theme, failureContrast, themePersistedAfterReload: true,
        memberSessionVerified: true, releasedResultVisible: true, frozenSourceReadOnly: true, submitDisabled: true,
        explicitFailureVisible: true, academicSnapshotsUnchanged: true, academicWrites: 0, noFabricatedLocalResult: true,
        reloadRestoresEditorAndResult: true, runtimeWorkersDrained: true });
    } finally {
      page.off('requestfailed', observeFailure);
      page.off('request', observeRequest);
      await closePage(owned);
    }
  }
}

/** Same real-host fixture/auth/Monaco owner as A3; official effects have a separate oracle. */
export async function runCoreCodingProof(environment: LearnerHostEnvironment, verify: (evidence: CoreCodingEvidence) => void, worker: CoreCodingWorkerControl): Promise<CoreCodingEvidence> {
  const base = resolve(root, 'apps/web/test-results/coding-surface-refoundation');
  await mkdir(base, { recursive: true });
  const directory = await mkdtemp(resolve(base, 'host-official-'));
  const hashes: Record<string, string> = {};
  for (const path of [
    'apps/web/scripts/coding-cycle-core-browser-e2e.mjs', 'apps/web/scripts/coding-cycle-core-contracts.mts',
    'apps/web/scripts/coding-access-closure-contracts.mts',
    'apps/web/scripts/coding-result-recovery-contracts.mts',
    'apps/web/scripts/coding-basic-gradebook-contracts.mts',
    'apps/web/node_modules/next/package.json',
    'apps/web/src/instrumentation.ts',
    'apps/web/src/lib/server/request-error-report.ts',
    'apps/web/scripts/coding-cycle-worker-control.mts',
    'apps/web/scripts/coding-cycle-cancellation-control.mts',
    'apps/web/scripts/coding-feedback-contracts.mts',
    'apps/web/scripts/coding-feedback-browser-support.mts',
    'apps/web/scripts/coding-navigation-contracts.mts',
    'apps/web/scripts/coding-navigation-browser-support.mts',
    'apps/web/scripts/coding-response-privacy.mts',
    'apps/web/scripts/coding-private-browser-observation.mts',
    'apps/web/scripts/coding-console-snapshot.mts',
    'apps/web/scripts/coding-private-projection-contracts.mts',
    'packages/features/coding-surface/src/storage.ts',
    'packages/features/coding-surface/src/workspace.ts',
    'apps/web/node_modules/playwright/package.json',
    'apps/web/src/lib/grading-scenarios/adapters/code/fixtures.mjs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Services/CodingAssignmentContentService.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Controllers/ProgramContentAuthoringController.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Authorization/RequireCourseCapabilityAttribute.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Authoring/ProgramContentAuthoringService.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments.CodeAdapter/CodeAssessmentTypeAdapter.cs',
    'apps/web/scripts/coding-route-observation.mjs',
    'apps/web/src/components/ui/theme-toggle.tsx',
    'apps/web/src/i18n/routing.ts',
    'apps/web/src/lib/learning/course-route.ts',
    'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/speedgrader-shell.tsx',
    'apps/web/src/hooks/use-mobile.ts',
    'packages/ui/src/components/resizable.tsx',
    'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/page.tsx',
    'packages/ui/src/components/select.tsx',
    'apps/web/src/app/[locale]/learn/courses/[slug]/activities/[activityId]/page.tsx',
    'apps/web/src/components/learning/course-access-gate.tsx',
    'apps/web/src/lib/learner/courses.ts',
    'apps/web/src/lib/learning/queries/course.ts',
    'apps/web/src/app/[locale]/(dashboards)/workspace/learning/courses/[course]/layout.tsx',
    'apps/web/src/app/[locale]/(dashboards)/workspace/learning/courses/[course]/assessments/[assessmentSlug]/submissions/page.tsx',
    'apps/web/src/app/[locale]/(dashboards)/workspace/learning/courses/[course]/assessments/[assessmentSlug]/submissions/[submissionId]/grade/page.tsx',
    'apps/web/src/components/learning/authoring/coding-authoring-route.ts',
    'apps/web/scripts/coding-learner-browser-proof.mts', 'apps/web/src/lib/coding-assignment/submission-intent.ts',
    'apps/web/scripts/coding-lab-browser-support.mjs',
    'apps/web/src/lib/grading-scenarios/adapters/code/contracts.ts',
    'apps/web/src/lib/grading-scenarios/adapters/code/fixtures.mjs',
    'apps/web/src/lib/grading-scenarios/adapters/code/lifecycle.server.ts',
    'apps/web/src/lib/grading-scenarios/adapters/code/api.server.ts',
    'apps/web/src/lib/grading-scenarios/adapters/code/storage.server.ts',
    'apps/web/src/lib/grading-scenarios/adapters/code/adapter.server.ts',
    'apps/web/src/lib/grading-scenarios/adapters/code/ports.ts',
    'apps/web/src/lib/grading-scenarios/adapters/code/staff-review.server.ts',
    'apps/web/src/lib/grading-scenarios/access.server.ts',
    'apps/web/src/lib/grading-scenarios/contracts.ts',
    'apps/web/src/lib/grading-scenarios/actions.ts',
    'apps/web/src/lib/grading-scenarios/service.server.ts',
    'apps/web/src/lib/grading-scenarios/registry.server.ts',
    'apps/web/src/components/learning/grading-validation/grading-scenario-lab.tsx',
    'apps/api/Source/Modules/GameGuild.Identity.Authorization/Controllers/TenantPermissionsController.cs',
    'apps/api/Source/Modules/GameGuild.Identity.Authorization/Commands/TenantPermissionCommands.cs',
    'apps/api/Source/Modules/GameGuild.Identity.Authorization/Services/FocusedPermissionServices.cs',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Identity.Authorization.dll',
    'packages/infrastructure/client/src/runtime/auth/providers/credentials.ts',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Identity.Tenants.dll',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Identity.Authentication.dll',
    'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Queries/GetLearnerDashboardQuery.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Queries/GetLearnerCourseWorkspaceQuery.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Queries/SearchLearnerWorkspaceQuery.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Controllers/LearnerWorkspaceController.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments/Services/TasksService.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Controllers/ProgramCrudController.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Controllers/ProgramContentController.cs',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Workspaces.dll',
    'apps/web/src/lib/learning/queries/tasks.ts',
    'apps/web/src/app/[locale]/learn/page.tsx',
    'apps/web/src/components/learning/coding-activity-client.tsx', 'packages/features/coding-surface/src/coding-workbench.tsx',
    'packages/features/coding-surface/src/monaco-loading.ts',
    'packages/features/coding-surface/src/types.ts',
    'packages/features/coding-surface/package.json',
    'apps/web/src/lib/learning/grading-runtime-actions.ts',
    'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/grading-panel.tsx',
    'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/speedgrader-workspace.tsx',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments/Controllers/AssessmentsController.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/AssessmentGradingRuntimeService.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/GradingExecutionOrchestrator.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/GradingRuntimeDatabaseLock.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/InstructorReviewStageHandler.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/OfficialGradingFinalizationSink.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/AssessmentGradebookProjectionService.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/AssessmentLearnerResultProjectionService.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Queries/LearnerWorkspaceMapper.cs',
    'apps/web/src/lib/learner/records.ts',
    'apps/web/src/app/[locale]/learn/courses/[slug]/grades/page.tsx',
    'packages/features/courses/src/components/learner/learner-records.tsx',
    'apps/web/src/components/learning/assessment-grading/assessment-grader.tsx',
    'apps/web/src/lib/coding-assignment/coding-surface-bridge.ts',
    'packages/features/coding-surface/src/coding-surface.tsx',
    'packages/features/coding-surface/src/workbench-session.ts',
    'packages/features/coding-surface/src/preview-runner.ts',
    'packages/features/coding-surface/src/local-execution.ts',
    'packages/features/coding-surface/src/execution-plan.ts',
    'packages/features/coding-surface/src/program-session.ts',
    'packages/features/coding-surface/src/program-output.tsx',
    'packages/features/coding-surface/src/test-results-panel.tsx',
    'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/submission-viewer.tsx',
    'packages/ui/src/styles/globals.css',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.API.dll',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.dll',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Courses.dll',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Enrollments.dll',
    'apps/api/Source/Modules/GameGuild.Learning.Enrollments/EnrollmentModuleApi.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Enrollments/CourseEnrollmentAccessReader.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Authorization/CourseAccess.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Services/ProgramWriteService.cs',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.CodeAdapter.dll',
    'packages/features/grading-executor-code/dist/build-receipt.json', 'apps/web/public/emception/manifest.json',
  ]) hashes[path] = createHash('sha256').update(await readFile(resolve(root, path))).digest('hex');
  const report: CoreHostReport = {
    kind: 'actual-host-coding-official-cycle', nextHost: true, realApi: true,
    authentication: 'real-browser-credentials-route', officialGrading: true,
    personas: ['non-admin-course-owner', 'enrolled-member', 'independent-enrolled-member'],
    cases: [], flows: [], technicalFlows: [], submissionNegatives: [], workerNegatives: [], timeoutNegatives: [], cancellationNegatives: [], reviewFeedback: [], resultRecovery: [], basicGradebook: [], privateProjection: [], navigation: [], access: [], reviewerThemes: [], reviewerSelection: [], reviewerViewport: [], reviewerLocal: [], reviewerStale: [], reviewerConcurrent: [], staffReview: [], staffRevocation: [], accessUi: [], inactiveEnrollment: [], authoringAccess: [], accessAfterRelease: [], accessUiAfterRelease: [], inactiveAfterRelease: [], otherTenant: [], otherTenantArchived: false, apiSessionObservations: [], privateLeaks: 0, consoleSnapshotFallbacks: 0, activeRuntimeWorkers: 0, errors: [], cleanupErrors: [],
    commit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(), environment, hashes,
    runtimeWorkerUrls: [], screenshots: [], accountLifecycle: 'sign-up-only-no-account-deletion',
    ownedFixture: { courseId: null, assessmentGroupId: null, lessonIds: [] }, passed: false,
  };
  const persist = () => writeFile(resolve(directory, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  const passed = (id: CoreCodingEvidence['cases'][number]['id']) => {
    report.cases.push({ id, passed: true });
    console.log(`[coding-official-host] ${id}`);
  };
  const capture = async (page: Page, name: string) => {
    await page.screenshot({ path: resolve(directory, `${name}.png`), fullPage: true });
    report.screenshots.push(`${name}.png`);
  };
  const pages: OwnedPage[] = [];
  const lessons: Lesson[] = [];
  const submitted: SubmittedCoreFlow[] = [];
  const memberships = new Map<string, string>();
  const definitions = new Map<Family, CodingAssignmentContent>();
  const rejectedByFamily = new Map<Family, Omit<CoreCodingSubmissionNegativeEvidence, 'validSubmissionRecovered'>>();
  const unavailableByFamily = new Map<Family, Omit<CoreCodingWorkerNegativeEvidence, 'validSubmissionRecovered'>>();
  const timedOutByFamily = new Map<Family, Omit<CoreCodingTimeoutNegativeEvidence, 'validSubmissionRecovered'>>();
  const cancelledByFamily = new Map<Family, Omit<CoreCodingCancellationNegativeEvidence, 'validSubmissionRecovered'>>();
  const canonicalMemberships = new Map<string, string>();
  const localProjectionChecks = new Set<string>();
  const releasedFeedback = new Map<string, string>();
  let secret = `core-private-${randomUUID()}`;
  let browser: Browser | undefined;
  let owner: Persona | undefined;
  let courseId: string | undefined;
  let accessTenantId: string | undefined;
  let lab: Awaited<ReturnType<typeof openCoreCodingLab>> | undefined;
  await persist();
  try {
    await verifyCodingCycleToolchain(resolve(root, 'apps/web/public/emception/manifest.json'));
    browser = await chromium.launch({ headless: true, executablePath: process.env.CODING_CYCLE_CHROMIUM_EXECUTABLE });
    lab = await openCoreCodingLab(browser, environment.webBaseUrl, (error) => report.errors.push(error));
    await lab.prepare();
    const manifest = record(JSON.parse(await readFile(resolve(root, 'apps/web/test-results/coding-grading-scenarios/basic-coding/manifest.json'), 'utf8')));
    assert.equal(manifest.scenarioKey, 'basic-coding');
    assert.equal(manifest.checkpoint, 'learner-ready');
    const resources = record(manifest.resources);
    const people = record(manifest.personas);
    accessTenantId = text(resources.accessTenantId);
    assert.notEqual(accessTenantId, record(manifest.environment).tenantId, 'The fixture must own an independent tenant.');
    secret = `${text(manifest.marker)}-private`;
    const persona = async (key: string) => {
      const value = record(people[key]);
      const identity = record(await request({ baseUrl: environment.apiBaseUrl }, '/v1/auth/sign-in', 'POST', { email: text(value.email), password: text(value.password), tenantId: record(manifest.environment).tenantId }));
      const result = memberIdentity(environment, identity, text(value.email), text(value.password));
      assert.equal(result.userId, value.userId);
      assert.equal(result.api.tenantId, record(manifest.environment).tenantId);
      return result;
    };
    owner = await persona('instructor');
    const learners: { persona: Persona; answer: CoreCodingAnswer }[] = [
      { persona: await persona('learnerA'), answer: 'correct' },
      { persona: await persona('learnerB'), answer: 'incorrect' },
      { persona: await persona('learnerC'), answer: 'compile-error' },
      { persona: await persona('learnerD'), answer: 'runtime-error' },
    ];
    for (const key of ['learnerA', 'learnerB', 'learnerC', 'learnerD']) {
      const identity = record(people[key]);
      canonicalMemberships.set(text(identity.userId), text(identity.enrollmentId));
    }
    const outsider = await persona('outsider');
    const staffReviewer = await persona('staffReviewer');
    assert.equal(resources.staffReviewGrant, true);
    assert.equal(record(people.staffReviewer).enrollmentId, null);
    assert.ok([owner, outsider, ...learners.map(value => value.persona)].every(value => value.userId !== staffReviewer.userId));
    courseId = text(resources.courseId);
    report.ownedFixture.courseId = courseId;
    const gradeGroupId = text(resources.assessmentGroupId);
    const gradeGroups = objects(await request(owner.api, `/v1/assessments/course/${courseId}/groups`));
    assert.equal(gradeGroups.length, 1, 'The core fixture must have exactly one owned basic grade group.');
    assert.equal(gradeGroups[0]?.id, gradeGroupId);
    assert.equal(gradeGroups[0]?.courseId, courseId);
    assert.equal(gradeGroups[0]?.name, `[${text(manifest.marker)}] Basic coding gradebook`);
    assert.equal(gradeGroups[0]?.weightPercent, 10000);
    const gradeAssessments = objects(await request(owner.api, `/v1/assessments/course/${courseId}`));
    assert.equal(gradeAssessments.length, objects(resources.targets).length);
    for (const target of objects(resources.targets)) {
      const matches = gradeAssessments.filter(assessment => assessment.id === target.assessmentId && assessment.contentId === target.contentId);
      assert.equal(matches.length, 1);
      assert.equal(matches[0]?.assessmentGroupId, gradeGroupId);
    }
    report.ownedFixture.assessmentGroupId = gradeGroupId;
    await persist();
    const slug = text(resources.courseSlug);
    for (const target of objects(resources.targets)) {
      assert.ok(target.key === 'function' || target.key === 'standard-io');
      const family = target.key;
      const lesson: Lesson = { id: text(target.contentId), slug: text(target.contentSlug), family, assessmentId: text(target.assessmentId), revisionId: text(target.revisionId) };
      lessons.push(lesson);
      report.ownedFixture.lessonIds.push(lesson.id);
      await persist();
      const definition = createCoreCodingDefinition(family, `${secret}-${family}`);
      definitions.set(family, definition);
    }
    assert.equal(lessons.length, 2);
    for (const { persona: learner } of learners) {
      memberships.set(learner.userId, resolveLearnerHostMembership(await request(learner.api, `/v1/courses/${courseId}/me/progress`), { courseId, userId: learner.userId }));
    }
    const navigationPreflight = await openPage(browser, environment, await renewMember(environment, owner), secret, report, false, pages);
    for (const lesson of lessons) {
      for (const locale of CODING_NAVIGATION_LOCALES) {
        await reviewerCodingListNavigation(navigationPreflight.page, { origin: environment.webBaseUrl, courseSlug: slug,
          assessmentId: lesson.assessmentId, family: lesson.family, locale });
        console.log(`[coding-official-host] course-navigation-preflight ${lesson.family} ${locale}`);
      }
    }
    await closePage(navigationPreflight);
    for (const { persona: originalLearner, answer } of learners) {
      const learner = await renewMember(environment, originalLearner);
      const student = await openPage(browser, environment, learner, secret, report, true, pages);
      for (const lesson of lessons) {
        console.log(`[coding-official-host] solve ${lesson.family} ${answer}`);
        const source = coreCodingSubmissionSource(lesson.family, answer);
        const url = `${environment.webBaseUrl}/learn/courses/${slug}/activities/assessment-${lesson.assessmentId}`;
        const surface = await solver(student, url);
        if (answer === 'correct') {
          const existing = objects(await request(learner.api, `/v1/assessments/my-submissions/${text(memberships.get(learner.userId))}`))
            .filter(value => value.assessmentId === lesson.assessmentId);
          assert.equal(existing.length, 1);
          report.privateProjection.push(await observeCorePrivateProjection(student, environment,
            owner, learner, courseId,
            lesson, text(existing[0]?.id), lesson.revisionId, secret, 'delivery'));
        }
        if (answer === 'correct' || answer === 'incorrect') {
          await publicTests(surface, false, 2);
          await drained(student);
        }
        if (answer !== 'incorrect') await pasteCoreSource(student.page, surface, source);
        if (answer === 'correct') {
          await publicTests(surface, true, 2);
          await drained(student);
        }
        const baseline = objects(await request(learner.api, `/v1/assessments/my-submissions/${text(memberships.get(learner.userId))}`))
          .filter((value) => value.assessmentId === lesson.assessmentId);
        assert.equal(baseline.length, 1);
        const submissionId = text(baseline[0]?.id);
        if (answer === 'correct') {
          report.privateProjection.push(await observeCorePrivateProjection(student, environment,
            owner, learner, courseId,
            lesson, submissionId, lesson.revisionId, secret, 'after-practice'));
          const negative = await rejectInvalidCoreSubmissions(owner, learner, lesson, submissionId, secret);
          await assertRenderedEditorSource(student.page, surface.locator('.monaco-editor'), source);
          await expect(student.page.getByRole('button', { name: 'Submit', exact: true })).toBeEnabled();
          await expect(student.page.getByRole('status').filter({ hasText: 'Submission received.' })).toHaveCount(0);
          await capture(student.page, `${lesson.family}-submission-rejected`);
          rejectedByFamily.set(lesson.family, { ...negative, learnerCanSubmitAfterRejection: true });
        }
        const dispatches: SubmittedCoreFlow['dispatches'] = [];
        const expected: CodeSubmissionEnvelope = { schemaVersion: 1, contentType: 'coding-assignment', payloadSchema: 'code-files',
          payload: { files: answer === 'incorrect' ? {} : { [sourcePath]: { content: source, encoding: 'text' } } } };
        const timedOut: Awaited<ReturnType<typeof observeCoreProgramTimeout>> | undefined = answer === 'correct'
          ? await observeCoreProgramTimeout(student, surface, owner, learner, lesson, submissionId, secret) : undefined;
        if (timedOut) {
          await capture(student.page, `${lesson.family}-program-timeout`);
          const restored = await solver(student, url);
          await pasteCoreSource(student.page, restored, source);
          await expect(student.page.getByRole('button', { name: 'Submit', exact: true })).toBeEnabled();
          await expect(student.page.getByRole('button', { name: 'Retry submission', exact: true })).toHaveCount(0);
        }
        const unavailable: Awaited<ReturnType<typeof observeUnavailableCoreWorker>> | undefined = answer === 'correct'
          ? await observeUnavailableCoreWorker(worker, student, surface, owner, learner, lesson, submissionId, expected, secret) : undefined;
        if (unavailable) await capture(student.page, `${lesson.family}-worker-unavailable`);
        if (timedOut) {
          assert.ok(unavailable && unavailable.dispatch.key !== timedOut.dispatch.key, 'Corrected source must start a new submission intent, not rewrite the rejected one.');
          assert.ok(!isDeepStrictEqual(unavailable.dispatch.response, timedOut.dispatch.response));
          timedOutByFamily.set(lesson.family, { ...timedOut.observation, newIntentAfterReload: true });
        }
        if (unavailable) {
          cancelledByFamily.set(lesson.family, await observeCoreOfficialCancellation(worker, student, surface, owner, learner, lesson, submissionId, unavailable.dispatch));
          await capture(student.page, `${lesson.family}-official-request-cancelled`);
        }
        const matcher = `**/activities/assessment-${lesson.assessmentId}*`;
        await student.page.route(matcher, async (route) => {
          const incoming = route.request();
          if (incoming.method() !== 'POST' || !incoming.headers()['next-action'] || !incoming.postData()?.includes('"code-files"')) {
            await route.continue();
            return;
          }
          try {
            const argumentsValue: unknown = JSON.parse(incoming.postData() ?? '');
            assert.ok(Array.isArray(argumentsValue) && argumentsValue.length === 3, 'The submit action must send the canonical three arguments.');
            const args: readonly unknown[] = argumentsValue;
            assert.equal(args[0], submissionId);
            assert.ok(isDeepStrictEqual(args[1], expected), 'The outgoing response differs from the visible files.');
            dispatches.push({ response: structuredClone(expected), key: text(args[2]) });
            const actual = await route.fetch({ timeout: 330_000, maxRetries: 0 });
            assert.ok(actual.ok(), `The real submit action failed (HTTP ${actual.status()}).`);
            const committed = record(await request(learner.api, `/v1/assessments/runtime-submissions/${submissionId}`));
            assert.ok(isDeepStrictEqual(record(committed.execution).submittedResponse, expected), 'The backend did not commit the captured response.');
            if (dispatches.length === 1) await route.abort('failed');
            else await route.fulfill({ response: actual });
          } catch (error: unknown) {
            report.errors.push(error instanceof Error ? error.message : 'Official request observation failed.');
            await route.abort('failed');
          }
        });
        await student.page.getByRole('button', { name: unavailable ? 'Retry submission' : 'Submit', exact: true }).click();
        await expect(student.page.getByRole('button', { name: 'Retry submission', exact: true })).toBeEnabled({ timeout: 330_000 });
        assert.equal(report.errors.length, 0, 'The lost-ack observer failed before confirming backend commit.');
        await view(surface, 'Code');
        await student.page.locator('.monaco-editor .view-lines').click();
        await student.page.keyboard.insertText('changed after sending');
        await assertRenderedEditorSource(student.page, surface.locator('.monaco-editor'), source);
        await capture(student.page, `${lesson.family}-${answer}-unconfirmed`);
        await student.page.getByRole('button', { name: 'Retry submission', exact: true }).click();
        await expect(student.page).toHaveURL(new RegExp(`/learn/courses/${slug}/activities$`), { timeout: 330_000 });
        await student.page.unroute(matcher);
        assert.equal(dispatches.length, 2);
        assert.ok(isDeepStrictEqual(dispatches[1], dispatches[0]), 'The retry changed the captured response or idempotency key.');
        if (unavailable) {
          assert.ok(dispatches.every((dispatch) => isDeepStrictEqual(dispatch, unavailable.dispatch)), 'Restoring the worker changed the frozen response or retry key.');
          unavailableByFamily.set(lesson.family, { ...unavailable.observation, captureRequests: dispatches.length + 1, sameResponseAndKey: true });
        }
        const runtime = record(await request(learner.api, `/v1/assessments/runtime-submissions/${submissionId}`));
        assert.equal(runtime.definitionRevisionId, lesson.revisionId);
        assert.ok(isDeepStrictEqual(record(runtime.execution).submittedResponse, expected), 'The restored official response differs from its snapshot.');
        assert.equal(record(runtime.execution).learnerVisibleResult, null);
        assert.equal(record(runtime.execution).instructorVisibleContent, null);
        const fileId = text(definitions.get(lesson.family)?.Data.Files[sourcePath]?.Id);
        const draft = { schemaVersion: 1, files: [{ fileId, path: sourcePath, content: 'local draft must not replace the receipt', encoding: 'text' }] };
        await student.page.evaluate(({ tenant, actor, revision, attempt, value }) => {
          const keys = Object.keys(localStorage).filter((key) => key.startsWith('gameguild.coding.workspace.') &&
            [tenant, actor, revision, attempt].every((part) => key.includes(encodeURIComponent(part))));
          if (keys.length !== 1 || !keys[0]) throw new Error('The owned local draft namespace is missing or ambiguous.');
          localStorage.setItem(keys[0], JSON.stringify(value));
        }, { tenant: text(learner.api.tenantId), actor: learner.userId, revision: lesson.revisionId, attempt: submissionId, value: draft });
        const restored = await solver(student, url);
        await view(restored, 'Code');
        await assertRenderedEditorSource(student.page, restored.locator('.monaco-editor'), source);
        await expect(student.page.getByRole('button', { name: 'Submit', exact: true })).toBeDisabled();
        await expect(student.page.getByRole('status').filter({ hasText: 'Submission received.' })).toContainText('when available');
        submitted.push({ persona: learner, lesson, answer, submissionId, revisionId: lesson.revisionId, dispatches, localDraftIgnored: true, snapshotMatches: true });
      }
      await closePage(student);
    }
    for (const family of ['standard-io', 'function'] as const) passed(`UX05-B-${family}-capture-retry`);
    await persist();
    for (const lesson of lessons) {
      const target = submitted.find(flow => flow.lesson === lesson && flow.answer === 'correct');
      const independent = learners.find(learner => learner.answer === 'incorrect');
      assert.ok(target && independent);
      const access = await observeSameTenantAccess(browser, environment, owner, outsider, target, independent,
        courseId, slug, text(memberships.get(target.persona.userId)), secret, report, pages, capture, 'before-release');
      report.access.push(...access.access);
      report.accessUi.push(...access.ui);
      await persist();
    }
    const inactive = await persona('learnerD');
    report.inactiveEnrollment.push(...await observeInactiveEnrollment(browser, environment, await renewMember(environment, owner), inactive,
      courseId, slug, text(record(people.learnerD).enrollmentId), text(memberships.get(inactive.userId)), submitted, secret, report, pages, capture));
    await persist();
    for (const lesson of lessons) {
      console.log(`[coding-official-host] other-tenant ${lesson.family}`);
      const target = submitted.find(flow => flow.lesson === lesson && flow.answer === 'correct');
      assert.ok(target);
      const original = await renewMember(environment, target.persona);
      const originalRuntime = await fetch(`${original.api.baseUrl}/v1/assessments/runtime-submissions/${target.submissionId}`, {
        redirect: 'error', signal: AbortSignal.timeout(30_000),
        headers: { Authorization: `Bearer ${text(original.api.token)}`, 'X-Tenant-Id': text(original.api.tenantId) },
      });
      assert.equal(originalRuntime.status, 200, 'The same learner must have legitimate runtime access in the original tenant.');
      const originalRuntimeBody = record(await originalRuntime.json());
      assert.equal(originalRuntimeBody.submissionId, target.submissionId);
      const { foreign, positiveApiStatus } = await otherTenantIdentity(environment, original, text(accessTenantId), text(resources.accessMembershipId));
      owner = await renewMember(environment, owner);
      const runtimePath = `/v1/assessments/runtime-submissions/${target.submissionId}`;
      const queuePath = `/v1/assessments/${lesson.assessmentId}/grading-queue`;
      const ownerBeforeAggregates = await request(owner.api, runtimePath);
      const queueBeforeAggregates = await request(owner.api, queuePath);
      const aggregatePaths: Readonly<Record<(typeof CODING_LEARNER_AGGREGATES)[number], string>> = {
        dashboard: '/v1/learning/me/dashboard', workspace: `/v1/learning/courses/${courseId}/workspace`,
        'course-progress': `/v1/courses/${courseId}/me/progress`,
        search: `/v1/learning/me/search?q=${encodeURIComponent(text(manifest.marker))}`, tasks: '/v1/me/tasks',
      };
      const aggregates: CodingOtherTenantEvidence['aggregates'][number][] = [];
      for (const operation of CODING_LEARNER_AGGREGATES) {
        const response: Response = await fetch(`${foreign.api.baseUrl}${aggregatePaths[operation]}`, {
          redirect: 'error', signal: AbortSignal.timeout(30_000),
          headers: { Authorization: `Bearer ${text(foreign.api.token)}`, 'X-Tenant-Id': text(foreign.api.tenantId) },
        });
        assert.equal(response.status, operation === 'workspace' || operation === 'course-progress' ? 404 : 200, 'The learner aggregate has an unexpected response contract.');
        const body: unknown = await response.json();
        if (operation === 'dashboard') {
          for (const key of ['courses', 'upcoming', 'deadlines', 'grades', 'certificates', 'announcements']) assert.deepEqual(record(body)[key], []);
        } else if (operation === 'search') assert.deepEqual(body, []);
        else if (operation === 'tasks') assert.deepEqual(record(body).items, []);
        else assert.ok(['course', 'content', 'submissions', 'enrollmentId', 'contentProgress', 'completionPercentage'].every(key => !(key in record(body))), 'An inaccessible learner projection returned academic context.');
        assert.ok(!JSON.stringify(body).includes(text(manifest.marker)) && !JSON.stringify(body).includes(secret), 'A learner aggregate disclosed foreign course data.');
        assert.deepEqual(await request(owner.api, runtimePath), ownerBeforeAggregates);
        assert.deepEqual(await request(original.api, runtimePath), originalRuntimeBody);
        assert.deepEqual(await request(owner.api, queuePath), queueBeforeAggregates);
        aggregates.push({ operation, status: response.status, scoped: true });
      }
      const foreignBrowser = await openPage(browser, environment, foreign, secret, report, true, pages);
      // The allowed access tenant's name shares the fixture marker; inspect the original course identity.
      const homePrivacy = observeCodingResponsePrivacy(foreignBrowser.page, courseId,
        () => report.privateLeaks++, error => report.errors.push(error));
      const beforeHomeErrors = report.errors.length;
      try {
        await foreignBrowser.page.goto(`${environment.webBaseUrl}/learn`, { waitUntil: 'load' });
        await expect(foreignBrowser.page.getByRole('heading', { name: /Welcome back/ })).toBeVisible();
        await expect(foreignBrowser.page.getByRole('heading', { name: 'Your learning space is ready', exact: true })).toBeVisible();
        await expect(foreignBrowser.page.locator(`a[href*="/learn/courses/${slug}"]`)).toHaveCount(0);
        assert.ok(!(await foreignBrowser.page.locator('body').innerText()).includes(`[${text(manifest.marker)}] Basic coding`));
        await drained(foreignBrowser);
        await homePrivacy.finish();
        assert.ok(homePrivacy.scannedResponses > 0, 'Foreign home HTML/RSC inspection did not complete.');
        assert.equal(report.errors.length, beforeHomeErrors, 'Foreign home output disclosed original course data or could not be inspected.');
        await capture(foreignBrowser.page, `${lesson.family}-other-tenant-positive-control`);
      } finally { await homePrivacy.finish(); await closePage(foreignBrowser); }
      const contentBrowser = await openPage(browser, environment, foreign, secret, report, true, pages);
      try {
        await contentBrowser.page.goto(`${environment.webBaseUrl}/learn/courses/${slug}/content`, { waitUntil: 'load' });
        await expect(contentBrowser.page.getByRole('heading', { name: 'Join this course', exact: true })).toBeVisible();
        await expect(contentBrowser.page.getByRole('heading', { name: 'Course content', exact: true })).toHaveCount(0);
        await drained(contentBrowser);
        await capture(contentBrowser.page, `${lesson.family}-other-tenant-course-content`);
      } finally { await closePage(contentBrowser); }
      assert.deepEqual(await request(owner.api, runtimePath), ownerBeforeAggregates);
      assert.deepEqual(await request(original.api, runtimePath), originalRuntimeBody);
      assert.deepEqual(await request(owner.api, queuePath), queueBeforeAggregates);
      const protectedAccess = await observeOtherTenantProtectedAccess(browser, environment, await renewMember(environment, owner), await renewMember(environment, target.persona),
        foreign, courseId, slug, text(memberships.get(target.persona.userId)), lesson, target.submissionId, secret, report, pages, capture, 'before-release');
      report.otherTenant.push({ family: lesson.family, role: 'Member', tenantDiffers: true, tokenTenantMatches: true,
        browserSessionMatches: true, membershipIdentityMatches: true, positiveApiStatus,
        originalRuntimeStatus: originalRuntime.status, academicSnapshotsUnchanged: true,
        aggregates, homeEmptyStateVisible: true, homeDocumentRedacted: true, courseContentGated: true,
        ...protectedAccess, postRelease: [],
      });
      await persist();
    }
    owner = await renewMember(environment, owner);
    for (const lesson of lessons) {
      const path = `/v1/courses/${courseId}/content/${lesson.id}/authoring`;
      const draft = record(await request(owner.api, path));
      const changed = createCoreCodingDefinition(lesson.family, `${secret}-${lesson.family}`);
      assert.ok(changed.Problem);
      const updated = { ...changed, Problem: { ...changed.Problem, Statement: 'Changed teacher draft after the original submissions.' } };
      const saved = record(await request(owner.api, path, 'PUT', { revision: draft.revision, payload: { ...record(draft.payload), jsonBody: updated } }));
      await request(owner.api, `${path}/publish`, 'POST', { revision: saved.revision });
      const state = record(await request(owner.api, `/v1/assessments/${lesson.assessmentId}/authoring-state`));
      lesson.revisionId = text(record(state.published).revisionId);
      assert.ok(submitted.filter((flow) => flow.lesson === lesson).every((flow) => flow.revisionId !== lesson.revisionId));
    }
    const changedReviewFamilies = new Set<Family>();
    for (const flow of submitted) {
      console.log(`[coding-official-host] review ${flow.lesson.family} ${flow.answer}`);
      const expectedScore = flow.answer === 'correct' ? 10_000 : 0;
      const technical = flow.answer === 'compile-error' || flow.answer === 'runtime-error';
      const category = flow.answer === 'compile-error' ? 'Compilation error in the submitted code.' : 'Runtime error in the submitted program.';
      owner = await renewMember(environment, owner);
      const runtimePath = `/v1/assessments/runtime-submissions/${flow.submissionId}`;
      const beforeReview = record(await request(owner.api, runtimePath));
      assert.equal(beforeReview.definitionRevisionId, flow.revisionId);
      const execution = record(beforeReview.execution);
      assert.equal(execution.requiresInstructorReview, true);
      const result = record(execution.instructorVisibleResult);
      const autoItem = objects(result.items).find((value) => value.itemId === 'code');
      assert.ok(autoItem);
      assert.equal(autoItem.reviewMethod, 'AutomatedReview');
      assert.equal(coreScore(autoItem.score), expectedScore);
      assert.equal(coreScore(autoItem.maxScore), 10_000);
      const roundId = text(execution.activeRoundId);
      assert.equal(beforeReview.submissionId, flow.submissionId);
      assert.equal(execution.definitionRevisionId, flow.revisionId);
      assert.equal(execution.context, 'official-submission');
      assert.equal(autoItem.handlerKey, 'code-wasm-review');
      assert.equal(autoItem.handlerVersion, '1');
      if (technical) {
        assert.ok(text(autoItem.feedback).includes(category), 'The official item lost the student failure category.');
        assert.ok(!text(autoItem.feedback).includes('did not meet test expectations'), 'A technical code failure became an ordinary wrong answer.');
      }
      const frozen = record(execution.instructorVisibleContent);
      assert.equal(record(frozen.Problem).Statement, definitions.get(flow.lesson.family)?.Problem?.Statement);
      let staffScope: Awaited<ReturnType<typeof observeStaffReviewAccess>> | undefined;
      if (flow.answer === 'compile-error') {
        const independent = submitted.find(candidate => candidate.lesson === flow.lesson && candidate.answer === 'correct');
        assert.ok(independent);
        staffScope = await observeStaffReviewAccess(await renewMember(environment, staffReviewer), owner, courseId, flow, independent, beforeReview);
      }
      let teacher = await openPage(browser, environment, staffScope?.persona ?? owner, secret, report, false, pages);
      const graderUrl = `${environment.webBaseUrl}/speedgrader/assessments/${flow.lesson.assessmentId}?course=${slug}&submission=${flow.submissionId}`;
      if (!technical) {
        const locale = flow.answer === 'correct' ? 'en-US' : 'pt-BR';
        report.navigation.push(await reviewerCodingNavigation(teacher.page, { origin: environment.webBaseUrl, courseSlug: slug,
          assessmentId: flow.lesson.assessmentId, submissionId: flow.submissionId, family: flow.lesson.family, locale }));
        await capture(teacher.page, `${flow.lesson.family}-reviewer-navigation-${locale}`);
        const alternate = submitted.find(candidate => candidate.lesson === flow.lesson && candidate.answer === (flow.answer === 'correct' ? 'incorrect' : 'correct'));
        assert.ok(alternate, 'Reviewer selection requires another learner with a different frozen response and score.');
        const practiceProjections = [];
        for (const candidate of [flow, alternate]) practiceProjections.push(await request(owner.api,
          `/v1/assessments/course/${courseId}/gradebook/${text(memberships.get(candidate.persona.userId))}`));
        const selection = await observeReviewerSelection(teacher, environment, owner, flow, alternate, locale, capture);
        for (const [index, candidate] of [flow, alternate].entries()) {
          assert.ok(isDeepStrictEqual(await request(owner.api,
            `/v1/assessments/course/${courseId}/gradebook/${text(memberships.get(candidate.persona.userId))}`), practiceProjections[index]),
          'Actual local reviewer practice changed the basic gradebook.');
          localProjectionChecks.add(candidate.submissionId);
        }
        report.reviewerSelection.push(selection.selection);
        report.reviewerViewport.push(selection.viewport);
        report.reviewerLocal.push(...selection.local);
      } else await teacher.page.goto(graderUrl, { waitUntil: 'load' });
      if (flow.answer === 'correct') {
        for (const theme of ['light', 'dark'] as const) {
          await teacher.page.goto(`${environment.webBaseUrl}/learn`, { waitUntil: 'load' });
          await selectCodingHostTheme(teacher.page, theme);
          await teacher.page.goto(graderUrl, { waitUntil: 'load' });
          await teacher.page.reload({ waitUntil: 'load' });
          await expect.poll(() => teacher.page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(theme === 'dark');
          const score = teacher.page.getByTestId('item-score-code');
          await expect(score).toBeEnabled();
          const feedback = teacher.page.getByLabel('Overall feedback', { exact: true });
          const scoreContrast = await observeCodingTextContrast(score);
          const feedbackContrast = await observeCodingTextContrast(feedback);
          await capture(teacher.page, `${flow.lesson.family}-supported-reviewer-theme-${theme}`);
          assert.ok(scoreContrast >= 4.5 && feedbackContrast >= 4.5, 'Supported reviewer theme leaves score or feedback unreadable.');
          report.reviewerThemes.push({ family: flow.lesson.family, theme, persistedAfterReload: true, scoreContrast, feedbackContrast });
        }
      }
      const grader = teacher.page.getByTestId('code-grader-panel');
      await expect(grader.locator('.monaco-editor')).toBeVisible({ timeout: 120_000 });
      await assertRenderedEditorSource(teacher.page, grader.locator('.monaco-editor'), coreCodingSubmissionSource(flow.lesson.family, flow.answer));
      await grader.locator('.monaco-editor .view-lines').click();
      await teacher.page.keyboard.insertText('B2_READ_ONLY_PROBE');
      await assertRenderedEditorSource(teacher.page, grader.locator('.monaco-editor'), coreCodingSubmissionSource(flow.lesson.family, flow.answer));
      const unchanged = grader.getByTestId('unchanged-starter-code');
      await expect(grader.getByText(/no student code|assignment template only/i)).toHaveCount(0);
      if (flow.answer === 'incorrect') {
        assert.ok(changedReviewFamilies.has(flow.lesson.family), 'Unchanged-starter review requires its independent changed-code control.');
        await expect(unchanged).toHaveText('No file changes were submitted. The editor shows the frozen starter files used for this attempt.');
        await inCodingFeedbackThemes(teacher.page, async theme => {
          assert.ok(await observeCodingTextContrast(unchanged) >= 4.5, 'The frozen starter note must remain readable in both host themes.');
          await capture(teacher.page, `${flow.lesson.family}-unchanged-starter-${theme}`);
        });
        report.reviewFeedback.push({ family: flow.lesson.family, unchangedStarterIdentified: true,
          changedResponseNoteAbsent: true, frozenSourceReadOnly: true });
      } else {
        await expect(unchanged).toHaveCount(0);
        changedReviewFamilies.add(flow.lesson.family);
      }
      if (technical) await expect(teacher.page.getByPlaceholder('Item feedback', { exact: true })).toHaveValue(text(autoItem.feedback));
      if (staffScope) {
        assert.ok(lab);
        const independent = submitted.find(candidate => candidate.lesson === flow.lesson && candidate.answer === 'correct');
        assert.ok(independent);
        console.log(`[coding-official-host] revoke staff ${flow.lesson.family}`);
        report.staffRevocation.push(await observeRevokedStaffAccess(browser, environment, lab, teacher, staffScope.persona, owner,
          flow, independent, courseId, slug, secret, report, pages, capture));
        await closePage(teacher);
        owner = await renewMember(environment, owner);
        staffScope = await observeStaffReviewAccess(await renewMember(environment, staffReviewer), owner, courseId, flow, independent, beforeReview);
        teacher = await openPage(browser, environment, staffScope.persona, secret, report, false, pages);
        await teacher.page.goto(graderUrl, { waitUntil: 'load' });
        await expect(teacher.page.getByTestId('resolve-instructor-review')).toBeEnabled();
        await assertRenderedEditorSource(teacher.page, teacher.page.getByTestId('code-grader-panel').locator('.monaco-editor'), coreCodingSubmissionSource(flow.lesson.family, flow.answer));
      }
      let feedback: string = technical ? `Reviewed ${flow.lesson.family}: ${category}`
        : `Reviewed ${flow.lesson.family}: ${flow.answer === 'correct' ? 'sum is correct' : 'sum needs correction'}.`;
      let stale: OwnedPage | undefined;
      let alternate: SubmittedCoreFlow | undefined;
      if (!technical) {
        alternate = submitted.find(candidate => candidate.lesson === flow.lesson && candidate.answer === (flow.answer === 'correct' ? 'incorrect' : 'correct'));
        assert.ok(alternate && alternate.persona.userId !== flow.persona.userId);
        stale = await openPage(browser, environment, owner, secret, report, false, pages);
        assert.notEqual(stale.context, teacher.context);
        await stale.page.goto(teacher.page.url(), { waitUntil: 'load' });
        await expect(stale.page.getByTestId('resolve-instructor-review')).toBeEnabled();
        const editor = stale.page.getByTestId('code-grader-panel').locator('.monaco-editor');
        await expect(editor).toBeVisible({ timeout: 120_000 });
        await assertRenderedEditorSource(stale.page, editor, coreCodingSubmissionSource(flow.lesson.family, flow.answer));
        assert.deepEqual(await request(owner.api, runtimePath), beforeReview, 'The second session did not load the original unreviewed snapshot.');
        await expect(stale.page.getByTestId('item-score-code')).toHaveValue(String(expectedScore / 100));
      }
      const activeLearner = await renewMember(environment, flow.persona);
      let concurrentEvidence: Omit<CodingReviewerConcurrentEvidence, 'loserReloadCanonical' | 'releasedAfterRecovery'> | undefined;
      if (stale && alternate) {
        console.log(`[coding-official-host] competing review ${flow.lesson.family} ${flow.answer}`);
        const competing = await observeConcurrentReviewers(teacher, stale, owner, activeLearner, flow, alternate, beforeReview, feedback, capture);
        teacher = competing.winner;
        stale = competing.loser;
        feedback = competing.feedback;
        concurrentEvidence = competing.evidence;
      } else {
        await teacher.page.getByTestId('item-score-code').fill(String(expectedScore / 100));
        await teacher.page.getByLabel('Overall feedback', { exact: true }).fill(feedback);
        await teacher.page.getByTestId('resolve-instructor-review').click();
        await expect(teacher.page.getByTestId('result-release-status')).toContainText('Ready to release', { timeout: 60_000 });
      }
      const reviewed = record(await request(owner.api, runtimePath));
      const reviewedExecution = record(reviewed.execution);
      assert.equal(coreScore(record(reviewedExecution.instructorVisibleResult).score), expectedScore);
      if (staffScope) {
        assert.deepEqual(await request(staffScope.persona.api, runtimePath), reviewed, 'Staff and owner must read the same canonical review.');
        assert.equal(reviewedExecution.requiresInstructorReview, false);
        assert.deepEqual(reviewedExecution.submittedResponse, execution.submittedResponse);
        assert.deepEqual(reviewedExecution.instructorVisibleContent, frozen);
        assert.equal(objects(reviewedExecution.history).length, 1);
        assert.equal(objects(reviewedExecution.history)[0]?.status, 'Finalized');
        assert.equal(record(reviewedExecution.instructorVisibleResult).feedback, feedback);
        const item = objects(record(reviewedExecution.instructorVisibleResult).items).find(value => value.itemId === 'code');
        assert.equal(item?.reviewMethod, 'InstructorReview');
        assert.equal(item.handlerKey, 'instructor-review');
        await staffScope.assertIndependentWork();
        await capture(teacher.page, `${flow.lesson.family}-distinct-staff-reviewed`);
      }
      let staleEvidence: Omit<CodingReviewerStaleEvidence, 'releasedAfterRecovery'> | undefined;
      if (stale && alternate) {
        console.log(`[coding-official-host] stale review ${flow.lesson.family} ${flow.answer}`);
        try { staleEvidence = await observeStaleReviewer(stale, environment, owner, activeLearner, flow, alternate, reviewed, feedback, capture); }
        finally { await closePage(stale); }
      }
      const hidden = record(await request(activeLearner.api, runtimePath));
      assert.equal(record(hidden.execution).learnerVisibleResult, null);
      assert.equal(record(hidden.execution).instructorVisibleResult, null);
      const waiting = await openPage(browser, environment, activeLearner, secret, report, true, pages);
      await waiting.page.goto(`${environment.webBaseUrl}/learn/courses/${slug}/activities/assessment-${flow.lesson.assessmentId}`, { waitUntil: 'load' });
      await expect(waiting.page.getByRole('status').filter({ hasText: 'Submission received.' })).toContainText('when available');
      await expect(waiting.page.getByText(feedback, { exact: true })).toHaveCount(0);
      if (flow.answer === 'correct') report.privateProjection.push(await observeCorePrivateProjection(waiting, environment,
        owner, activeLearner, courseId, flow.lesson, flow.submissionId, flow.revisionId, secret, 'withheld'));
      const gradebookInput = technical ? undefined : { environment, owner, flow, courseId, slug, groupId: gradeGroupId,
        membershipId: text(memberships.get(flow.persona.userId)), canonicalEnrollmentId: text(canonicalMemberships.get(flow.persona.userId)),
        feedback, practiceProjectionUnchanged: localProjectionChecks.has(flow.submissionId) };
      if (gradebookInput) {
        report.basicGradebook.push(await observeBasicCodingGradebook(waiting, { ...gradebookInput, stage: 'withheld' }, capture));
        await persist();
      }
      await closePage(waiting);
      assert.equal(reviewed.submissionId, flow.submissionId);
      assert.equal(reviewed.definitionRevisionId, flow.revisionId);
      assert.equal(reviewedExecution.activeRoundId, roundId);
      await capture(teacher.page, `${flow.lesson.family}-${flow.answer}-ready`);
      await teacher.page.getByTestId('release-result').click();
      await expect(teacher.page.getByTestId('result-release-status')).toContainText('Released to learner', { timeout: 60_000 });
      if (staffScope) await capture(teacher.page, `${flow.lesson.family}-distinct-staff-released`);
      await closePage(teacher);
      const fresh = await openPage(browser, environment, activeLearner, secret, report, true, pages);
      await fresh.page.goto(`${environment.webBaseUrl}/learn/courses/${slug}/activities/assessment-${flow.lesson.assessmentId}`, { waitUntil: 'load' });
      const visible = fresh.page.getByRole('status').filter({ hasText: 'Submission received.' });
      await expect(visible).toContainText(`Score: ${expectedScore / 100} / 100`);
      await expect(visible).toContainText(feedback);
      if (flow.answer === 'correct') report.privateProjection.push(await observeCorePrivateProjection(fresh, environment,
        owner, activeLearner, courseId, flow.lesson, flow.submissionId, flow.revisionId, secret, 'released'));
      await fresh.page.reload({ waitUntil: 'load' });
      await expect(visible).toContainText(feedback);
      await expect(visible).toContainText(`Score: ${expectedScore / 100} / 100`);
      if (technical) await expect(visible).toContainText(category);
      await capture(fresh.page, `${flow.lesson.family}-${flow.answer}-released`);
      const released = record(await request(activeLearner.api, runtimePath));
      const releasedExecution = record(released.execution);
      assert.ok(isDeepStrictEqual(releasedExecution.submittedResponse, flow.dispatches[0]?.response), 'The released response differs from its snapshot.');
      assert.equal(released.submissionId, flow.submissionId);
      assert.equal(released.definitionRevisionId, flow.revisionId);
      assert.equal(releasedExecution.activeRoundId, roundId);
      if (flow.answer === 'correct') {
        await observeCoreResultRecovery({ browser, environment, owner, learner: activeLearner, flow,
          membershipId: text(memberships.get(activeLearner.userId)), slug, secret, healthy: fresh, report, pages, feedback, capture });
      }
      if (staffScope) {
        const ownerReleased = record(await request(owner.api, runtimePath));
        assert.deepEqual(await request(staffScope.persona.api, runtimePath), ownerReleased);
        const canonical = record(ownerReleased.execution);
        assert.deepEqual(canonical.submittedResponse, execution.submittedResponse);
        assert.deepEqual(canonical.instructorVisibleContent, frozen);
        assert.equal(canonical.activeRoundId, roundId);
        assert.equal(objects(canonical.history).length, 1);
        assert.equal(objects(canonical.history)[0]?.released, true);
        assert.deepEqual(releasedExecution.learnerVisibleResult, canonical.instructorVisibleResult);
        await staffScope.assertIndependentWork();
        report.staffReview.push({ ...staffScope.evidence, browserSessionMatches: true, frozenSubmissionUnchanged: true,
          reviewCompletedThroughUi: true, staffResultMatchesOwner: true, singleRoundRetained: true,
          withheldUntilRelease: true, releaseCompletedThroughUi: true, freshLearnerResultMatches: true,
          independentSubmissionUnchanged: true, otherQueueEntriesUnchanged: true });
        console.log(`[coding-official-host] distinct-staff review-release ${flow.lesson.family}`);
      }
      if (technical) {
        const releasedItem = objects(record(releasedExecution.learnerVisibleResult).items).find((value) => value.itemId === 'code');
        assert.ok(releasedItem && text(releasedItem.feedback).includes(category), 'Released item feedback lost the official failure category.');
      }
      const count = objects(await request((await renewMember(environment, activeLearner)).api, `/v1/assessments/my-submissions/${text(memberships.get(activeLearner.userId))}`))
        .filter((value) => value.assessmentId === flow.lesson.assessmentId).length;
      const observed = { family: flow.lesson.family,
        captureRequests: flow.dispatches.length, sameResponseAndKey: isDeepStrictEqual(flow.dispatches[0], flow.dispatches[1]),
        attemptCount: count, roundCount: objects(reviewedExecution.history).length,
        snapshotMatches: flow.snapshotMatches, localDraftIgnored: flow.localDraftIgnored, frozenReview: true,
        withheldBeforeAndAfterReview: true, automatedScore: coreScore(autoItem.score),
        finalScore: coreScore(record(reviewedExecution.instructorVisibleResult).score),
        releasedScore: coreScore(record(releasedExecution.learnerVisibleResult).score),
        maxScore: coreScore(record(releasedExecution.learnerVisibleResult).maxScore), freshSessionFeedback: true };
      if (flow.answer === 'compile-error' || flow.answer === 'runtime-error') {
        report.technicalFlows.push({ ...observed, outcome: flow.answer,
          categoryVisibleToInstructor: true, categoryVisibleAfterRelease: true,
          observedContext: text(execution.context), observedHandlerKey: text(autoItem.handlerKey), observedHandlerVersion: text(autoItem.handlerVersion),
          sameSubmissionRevisionRound: true });
      } else {
        report.flows.push({ ...observed, answer: flow.answer });
        assert.ok(staleEvidence, 'The ordinary review must include its independently loaded stale-session contrast.');
        report.reviewerStale.push({ ...staleEvidence, releasedAfterRecovery: true });
        assert.ok(concurrentEvidence, 'The ordinary review must include both competing browser actions.');
        report.reviewerConcurrent.push({ ...concurrentEvidence, loserReloadCanonical: staleEvidence.reloadCanonical, releasedAfterRecovery: true });
        if (flow.answer === 'correct') {
          const negative = rejectedByFamily.get(flow.lesson.family);
          assert.ok(negative, 'The accepted submission has no preceding rejection observations.');
          report.submissionNegatives.push({ ...negative, validSubmissionRecovered: true });
          const unavailable = unavailableByFamily.get(flow.lesson.family);
          assert.ok(unavailable, 'The accepted submission has no preceding unavailable-worker observations.');
          report.workerNegatives.push({ ...unavailable, validSubmissionRecovered: true });
          const timedOut = timedOutByFamily.get(flow.lesson.family);
          assert.ok(timedOut, 'The accepted submission has no preceding timeout observations.');
          report.timeoutNegatives.push({ ...timedOut, validSubmissionRecovered: true });
          const cancelled = cancelledByFamily.get(flow.lesson.family);
          assert.ok(cancelled, 'The accepted submission has no preceding official cancellation observations.');
          report.cancellationNegatives.push({ ...cancelled, validSubmissionRecovered: true });
        }
      }
      await closePage(fresh);
      if (flow.answer === 'correct') {
        const privacyLearner = await renewMember(environment, flow.persona);
        const privacyFresh = await openPage(browser, environment, privacyLearner, secret, report, true, pages);
        assert.notEqual(privacyFresh.context, fresh.context);
        try {
          await solver(privacyFresh, `${environment.webBaseUrl}/learn/courses/${slug}/activities/assessment-${flow.lesson.assessmentId}`);
          report.privateProjection.push(await observeCorePrivateProjection(privacyFresh, environment,
            owner, privacyLearner, courseId,
            flow.lesson, flow.submissionId, flow.revisionId, secret, 'fresh-session'));
        } finally { await closePage(privacyFresh); }
      }
      if (gradebookInput) {
        const currentGradebook = await openPage(browser, environment, await renewMember(environment, flow.persona), secret, report, true, pages);
        try {
          report.basicGradebook.push(await observeBasicCodingGradebook(currentGradebook, { ...gradebookInput, stage: 'released' }, capture));
          report.basicGradebook.push(await observeBasicCodingGradebook(currentGradebook, { ...gradebookInput, stage: 'refreshed' }, capture));
        } finally { await closePage(currentGradebook); }
        const freshGradebook = await openPage(browser, environment, await renewMember(environment, flow.persona), secret, report, true, pages);
        try { report.basicGradebook.push(await observeBasicCodingGradebook(freshGradebook, { ...gradebookInput, stage: 'fresh-session' }, capture)); }
        finally { await closePage(freshGradebook); }
        releasedFeedback.set(flow.submissionId, feedback);
      }
      if (flow.answer === 'correct') {
        console.log(`[coding-official-host] other-tenant released ${flow.lesson.family}`);
        const original = await renewMember(environment, flow.persona);
        const positive = await fetch(`${original.api.baseUrl}${runtimePath}`, {
          redirect: 'error', signal: AbortSignal.timeout(30_000),
          headers: { Authorization: `Bearer ${text(original.api.token)}`, 'X-Tenant-Id': text(original.api.tenantId) },
        });
        assert.equal(positive.status, 200, 'The released runtime must remain available to its original learner.');
        const runtime = record(await positive.json());
        assert.equal(runtime.submissionId, flow.submissionId);
        assert.deepEqual(record(runtime.execution).learnerVisibleResult, releasedExecution.learnerVisibleResult);
        assert.ok(record(runtime.execution).learnerVisibleResult, 'The post-release contrast requires an actual released learner result.');
        const { foreign, positiveApiStatus } = await otherTenantIdentity(environment, original, text(accessTenantId), text(resources.accessMembershipId));
        const protectedAccess = await observeOtherTenantProtectedAccess(browser, environment, await renewMember(environment, owner), original,
          foreign, courseId, slug, text(memberships.get(original.userId)), flow.lesson, flow.submissionId, secret, report, pages, capture, 'after-release', feedback);
        const before = report.otherTenant.find(row => row.family === flow.lesson.family);
        assert.ok(before && before.postRelease.length === 0, 'The released tenant proof must extend exactly its original withheld observation.');
        report.otherTenant = report.otherTenant.map(row => row === before ? { ...row, postRelease: [{ role: 'Member', tenantDiffers: true,
          tokenTenantMatches: true, browserSessionMatches: true, membershipIdentityMatches: true, positiveApiStatus,
          originalRuntimeStatus: positive.status, originalResultReleased: true, academicSnapshotsUnchanged: true, ...protectedAccess }] } : row);
      }
      await persist();
    }
    for (const lesson of lessons) {
      const target = submitted.find(flow => flow.lesson === lesson && flow.answer === 'correct');
      const independent = learners.find(learner => learner.answer === 'incorrect');
      assert.ok(target && independent);
      const access = await observeSameTenantAccess(browser, environment, owner, outsider, target, independent,
        courseId, slug, text(memberships.get(target.persona.userId)), secret, report, pages, capture, 'after-release');
      report.accessAfterRelease.push(...access.access);
      report.accessUiAfterRelease.push(...access.ui);
      await persist();
    }
    report.inactiveAfterRelease.push(...await observeInactiveEnrollment(browser, environment, await renewMember(environment, owner), inactive,
      courseId, slug, text(record(people.learnerD).enrollmentId), text(memberships.get(inactive.userId)), submitted, secret, report, pages, capture, 'after-release'));
    await persist();
    for (const flow of submitted.filter(flow => flow.answer === 'correct' || flow.answer === 'incorrect')) {
      owner = await renewMember(environment, owner);
      const fresh = await openPage(browser, environment, await renewMember(environment, flow.persona), secret, report, true, pages);
      try {
        report.basicGradebook.push(await observeBasicCodingGradebook(fresh, {
          environment, owner, flow, courseId, slug, groupId: gradeGroupId,
          membershipId: text(memberships.get(flow.persona.userId)), canonicalEnrollmentId: text(canonicalMemberships.get(flow.persona.userId)),
          stage: 'completed-course', feedback: text(releasedFeedback.get(flow.submissionId)),
          practiceProjectionUnchanged: localProjectionChecks.has(flow.submissionId),
        }, capture));
        await persist();
      } finally { await closePage(fresh); }
    }
    for (const family of ['standard-io', 'function'] as const) {
      passed(`UX05-C-${family}-frozen-review`);
      passed(`UX05-C-${family}-withheld-release`);
    }
    passed('UX05-BC-wrong-answer');
    passed('UX05-BC-context-isolation');
    assert.equal(report.technicalFlows.length, CORE_CODING_TECHNICAL_CASE_IDS.length);
    for (const id of CORE_CODING_TECHNICAL_CASE_IDS) passed(id);
    assert.equal(report.submissionNegatives.length, CORE_CODING_SUBMISSION_CASE_IDS.length);
    for (const id of CORE_CODING_SUBMISSION_CASE_IDS) passed(id);
    assert.equal(report.workerNegatives.length, CORE_CODING_WORKER_CASE_IDS.length);
    for (const id of CORE_CODING_WORKER_CASE_IDS) passed(id);
    assert.equal(report.timeoutNegatives.length, CORE_CODING_TIMEOUT_CASE_IDS.length);
    for (const id of CORE_CODING_TIMEOUT_CASE_IDS) passed(id);
    assert.equal(report.cancellationNegatives.length, CORE_CODING_CANCELLATION_CASE_IDS.length);
    for (const id of CORE_CODING_CANCELLATION_CASE_IDS) passed(id);
    assertCodingBasicGradebook(report.basicGradebook);
    for (const id of CORE_CODING_BASIC_GRADEBOOK_CASE_IDS) passed(id);
    assertCodingPrivateProjection(report.privateProjection);
    passed(CODING_PRIVATE_PROJECTION_CASE_ID);
    assertCodingOtherTenant(report.otherTenant);
    passed(CORE_CODING_TENANT_ACCESS_CASE_ID);
    assertCodingAuthoringAccess(report.authoringAccess);
    for (const id of CODING_SAME_TENANT_ACCESS_CASE_IDS) passed(id);
    for (const owned of pages) await owned.privacy?.drain();
    assert.equal(report.errors.length, 0);
  } catch (error: unknown) {
    report.errors.push(error instanceof Error ? error.message : 'The official coding host failed.');
    await persist();
    console.error(`[coding-official-host] failure recorded: ${resolve(directory, 'report.json')}`);
    const current = pages.findLast((owned) => !owned.page.isClosed());
    if (current) {
      try { await capture(current.page, 'failure'); }
      catch { report.errors.push('The official failure capture failed.'); }
    }
  } finally {
    for (const owned of pages) {
      try { await closePage(owned); }
      catch { report.cleanupErrors.push('The official privacy observation did not drain before teardown.'); }
    }
    await persist();
    if (lab?.ownsPreparation) {
      try {
        const owned = record(JSON.parse(await readFile(resolve(root, 'apps/web/test-results/coding-grading-scenarios/basic-coding/manifest.json'), 'utf8')));
        assert.equal(owned.scenarioKey, 'basic-coding');
        const recordedEnvironment = record(owned.environment);
        assert.equal(recordedEnvironment.apiBaseUrl, environment.apiBaseUrl);
        assert.equal(recordedEnvironment.webBaseUrl, environment.webBaseUrl);
        const resources = record(owned.resources);
        if (resources.accessTenantId !== null) accessTenantId ??= text(resources.accessTenantId);
        if (resources.courseId !== null) courseId ??= text(resources.courseId);
        if (!owner) {
          const value = record(record(owned.personas).instructor);
          const identity = record(await request({ baseUrl: environment.apiBaseUrl }, '/v1/auth/sign-in', 'POST', {
            email: text(value.email), password: text(value.password), tenantId: text(recordedEnvironment.tenantId),
          }));
          owner = memberIdentity(environment, identity, text(value.email), text(value.password));
          assert.equal(owner.userId, value.userId);
          assert.equal(owner.api.tenantId, recordedEnvironment.tenantId);
        }
        await lab.reset();
        if (accessTenantId) {
          const archived = record(await request((await renewMember(environment, owner)).api, `/v1/tenants/${accessTenantId}`));
          assert.equal(archived.id, accessTenantId);
          assert.equal(archived.isArchived, true);
          assert.equal(archived.isActive, false);
          report.otherTenantArchived = true;
        }
      }
      catch (error: unknown) { report.cleanupErrors.push(error instanceof Error ? error.message : 'The owned Code lab reset failed.'); }
    }
    try { await lab?.close(); await browser?.close(); }
    catch { report.cleanupErrors.push('The official proof browser could not close.'); }
    report.activeRuntimeWorkers = pages.reduce((sum, owned) => sum + runtimeWorkers(owned).length, 0);
    report.consoleSnapshotFallbacks = pages.reduce((sum, owned) => sum + (owned.privacy?.snapshotInstallFailures ?? 0), 0);
    report.ownedFixture = { ...report.ownedFixture, courseId: courseId ?? null, lessonIds: lessons.map((lesson) => lesson.id) };
    if (report.cases.length === CORE_CODING_PROOF_CASE_IDS.length - 1 && report.activeRuntimeWorkers === 0 && report.errors.length === 0 && report.cleanupErrors.length === 0) passed('UX05-BC-cleanup');
    try { verify(report); report.passed = true; }
    catch (error: unknown) { report.errors.push(error instanceof Error ? error.message : 'The official coding gate failed.'); }
    await persist();
    console.log(`[coding-official-host] ${report.passed ? 'passed' : 'failed'}: ${resolve(directory, 'report.json')}`);
  }
  return report;
}
