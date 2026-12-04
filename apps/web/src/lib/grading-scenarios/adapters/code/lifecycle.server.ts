import 'server-only';

import { isDeepStrictEqual } from 'node:util';
import type { GradingScenarioCheck, GradingScenarioLink, GradingScenarioResetResult, GradingScenarioState, PrepareGradingScenarioInput } from '../../contracts';
import { CODE_PERSONAS, CODE_SCENARIO_KEY, codeCheckpoint, list, localOrigin, object, requireCodeScenario, selectCodeTargets, text, type CodeManifest, type CodePersonaKey, type CodeTargetResources } from './contracts';
import { CORE_SOURCE_PATH, coreCodingSolution, createCoreCodingDefinition } from './fixtures.mjs';
import type { CodeScenarioApi, CodeScenarioDependencies } from './ports';
import { createCodeManifest } from './storage.server';

function ensure(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
function diagnostic(error: unknown): string { return error instanceof Error ? error.message : 'Code scenario operation failed.'; }
function coursePath(manifest: CodeManifest): string { return `/v1/courses/${text(manifest.resources.courseId)}`; }
function contentPath(manifest: CodeManifest, target: CodeTargetResources): string { return `${coursePath(manifest)}/content/${text(target.contentId)}`; }
function ownsCourse(manifest: CodeManifest, course: Record<string, unknown>): void {
  ensure(course.id === manifest.resources.courseId && course.slug === manifest.resources.courseSlug &&
    course.title === `[${manifest.marker}] Basic coding` && course.creatorId === manifest.personas.instructor.userId,
  'Code reset/operation refused: course ownership does not match the manifest.');
}
function ownsContent(manifest: CodeManifest, target: CodeTargetResources, content: Record<string, unknown>): void {
  ensure(content.id === target.contentId && content.slug === target.contentSlug && content.title === `[${manifest.marker}] Addition ${target.key}`,
    'Code reset/operation refused: content ownership does not match the manifest.');
}
function workerResult(value: unknown, target: CodeTargetResources): void {
  const run = object(value);
  ensure(run.testRunId === target.testRunId && run.definitionRevisionId === target.revisionId, 'The official worker probe belongs to another run/revision.');
  const result = object(object(run.execution).instructorVisibleResult);
  const item = list(result.items).find((entry) => entry.itemId === 'code');
  ensure(item?.reviewMethod === 'AutomatedReview' && item.score === 10000 && item.maxScore === 10000,
    'The official Code worker did not verify the known reference result. Check CodeGradingWorker configuration and artifacts.');
}

export function codeScenarioState(manifest: CodeManifest | null, checks: GradingScenarioCheck[] = [], confirmed: string | null = null, failure: string | null = null): GradingScenarioState {
  const links: GradingScenarioLink[] = [];
  if (manifest?.resources.courseSlug) {
    const base = manifest.environment.webBaseUrl;
    const slug = encodeURIComponent(manifest.resources.courseSlug);
    links.push({ key: 'course', label: 'Course workspace', audience: 'Instructor', targetKey: null, href: `${base}/workspace/learning/courses/${slug}` });
    links.push({ key: 'learner-course', label: 'Learner course', audience: 'Learners', targetKey: null, href: `${base}/learn/courses/${slug}` });
    for (const target of manifest.resources.targets) {
      if (target.contentSlug) links.push({ key: `${target.key}:content`, label: 'Content editor', audience: 'Instructor', targetKey: target.key, href: `${base}/workspace/learning/courses/${slug}/content/${encodeURIComponent(target.contentSlug)}` });
      if (target.revisionId && target.assessmentId) {
        links.push({ key: `${target.key}:activity`, label: 'Learner activity', audience: 'Learners', targetKey: target.key, href: `${base}/learn/courses/${slug}/activities/assessment-${target.assessmentId}` });
        links.push({ key: `${target.key}:grader`, label: 'SpeedGrader', audience: 'Instructor', targetKey: target.key, href: `${base}/speedgrader/assessments/${target.assessmentId}?course=${slug}` });
      }
    }
  }
  const error = failure ?? manifest?.diagnostic ?? null;
  return {
    adapterKey: 'code', scenarioKey: CODE_SCENARIO_KEY, prepared: manifest !== null,
    health: error || checks.some((check) => !check.ok) ? 'unhealthy' : confirmed ? 'ready' : manifest ? 'unhealthy' : 'not-prepared',
    runId: manifest?.runId ?? null, marker: manifest?.marker ?? null, declaredCheckpoint: manifest?.checkpoint ?? null,
    confirmedCheckpoint: confirmed, nextCheckpoint: manifest?.checkpoint === 'authoring-ready' ? 'learner-ready' : null,
    updatedAt: manifest?.updatedAt ?? null, diagnostic: error ?? (manifest && !confirmed ? 'Refresh the live verification before using this scenario.' : null),
    targets: manifest?.resources.targets.map((target) => ({ key: target.key, title: `Addition ${target.key}`, declaredCheckpoint: manifest.checkpoint, confirmedCheckpoint: confirmed })) ?? [],
    personas: manifest ? CODE_PERSONAS.map((key) => ({ key,
      label: key === 'learnerA' ? 'Learner A' : key === 'learnerB' ? 'Learner B' : key === 'instructor' ? 'Instructor' : 'Outsider',
      email: manifest.personas[key].email, username: manifest.personas[key].username, password: manifest.personas[key].password, userId: manifest.personas[key].userId,
    })) : [],
    links, checks,
  };
}

export function createCodeScenarioLifecycle(dependencies: CodeScenarioDependencies) {
  const { store, connect, checkAssets } = dependencies;
  const persist = async (manifest: CodeManifest) => { manifest.updatedAt = new Date().toISOString(); await store.write(manifest); };

  async function verifyManifest(manifest: CodeManifest) {
    const checks: GradingScenarioCheck[] = [];
    const check = async (name: string, work: () => Promise<void>) => {
      try { await work(); checks.push({ name, ok: true, detail: null }); }
      catch (error) { checks.push({ name, ok: false, detail: diagnostic(error) }); }
    };
    const owner = await connect(manifest, 'instructor', false);
    await check('Owned course', async () => { ownsCourse(manifest, object(await owner.request('GET', coursePath(manifest)))); });
    for (const target of manifest.resources.targets) {
      await check(`${target.key}: authored definition`, async () => {
        ownsContent(manifest, target, object(await owner.request('GET', contentPath(manifest, target))));
        const draft = object(await owner.request('GET', `${contentPath(manifest, target)}/authoring`));
        const content = object(object(draft.payload).jsonBody);
        ensure(content.Type === 'coding-assignment' && content.ExerciseType === target.key, 'The Code draft has another exercise type.');
      });
      if (manifest.checkpoint === 'learner-ready') {
        await check(`${target.key}: published revision`, async () => {
          const state = object(await owner.request('GET', `/v1/assessments/${text(target.assessmentId)}/authoring-state`));
          ensure(object(state.published).revisionId === target.revisionId, 'The published Code revision changed; prepare/verify its new worker probe explicitly.');
        });
        await check(`${target.key}: official worker`, async () => { workerResult(await owner.request('GET', `/v1/assessments/test-runs/${text(target.testRunId)}`), target); });
      }
    }
    if (manifest.checkpoint === 'learner-ready') {
      await check('Published course and matching browser artifacts', async () => {
        ensure(object(await owner.request('GET', coursePath(manifest))).status === 'Published', 'The course is not published.');
        await checkAssets(manifest.environment.webBaseUrl);
      });
      for (const key of ['learnerA', 'learnerB'] as const) {
        await check(`${key}: active enrollment`, async () => {
          const learner = await connect(manifest, key, false);
          const enrollment = object(await learner.request('GET', `/api/learning/enrollments/${text(manifest.personas[key].enrollmentId)}`));
          ensure(enrollment.courseId === manifest.resources.courseId && enrollment.userId === manifest.personas[key].userId && enrollment.status === 'Active', 'The canonical learner enrollment is not active in this course.');
          const progress = object(await learner.request('GET', `${coursePath(manifest)}/me/progress`));
          ensure(progress.courseId === manifest.resources.courseId && progress.userId === manifest.personas[key].userId && !!text(progress.enrollmentId), 'The course-progress membership belongs to another actor/course.');
        });
      }
    }
    const confirmed = checks.every((entry) => entry.ok) && manifest.checkpoint !== 'empty' ? manifest.checkpoint : null;
    manifest.diagnostic = checks.filter((entry) => !entry.ok).map((entry) => `${entry.name}: ${entry.detail}`).join('; ') || null;
    await persist(manifest);
    return { state: codeScenarioState(manifest, checks, confirmed), progress: [] as string[] };
  }

  async function resetOwned(manifest: CodeManifest): Promise<GradingScenarioResetResult> {
    const result: GradingScenarioResetResult = { scenario: CODE_SCENARIO_KEY, removed: [], skipped: ['Persona accounts are retained; only scenario-owned course resources are reset.'], failures: [] };
    if (!manifest.resources.courseId && !manifest.personas.instructor.userId) { await store.remove(); return result; }
    const owner = await connect(manifest, 'instructor', false);
    if (!manifest.resources.courseId) {
      // The create may have committed before its response/manifest was saved.
      const matches = list(await owner.request('GET', `/v1/courses?q=${encodeURIComponent(manifest.marker)}`)).filter((course) => course.title === `[${manifest.marker}] Basic coding` && course.creatorId === manifest.personas.instructor.userId);
      ensure(matches.length <= 1, 'Reset refused: ambiguous Code course ownership.');
      if (!matches.length) { await store.remove(); return result; }
      manifest.resources.courseId = text(matches[0].id);
      manifest.resources.courseSlug = text(matches[0].slug);
      await persist(manifest);
    }
    const course = object(await owner.request('GET', coursePath(manifest)));
    ownsCourse(manifest, course);
    try {
      // Validate all remote ownership before the first destructive command.
      const contents = list(await owner.request('GET', `${coursePath(manifest)}/content`));
      for (const target of manifest.resources.targets) {
        if (!target.contentId) {
          const matches = contents.filter((content) => content.slug === target.key && content.title === `[${manifest.marker}] Addition ${target.key}`);
          ensure(matches.length <= 1, 'Reset refused: ambiguous Code content ownership.');
          if (matches.length) {
            target.contentId = text(matches[0].id); target.contentSlug = text(matches[0].slug);
            await persist(manifest);
          }
        }
        if (!target.contentId) continue;
        const content = contents.find((entry) => entry.id === target.contentId);
        if (content) ownsContent(manifest, target, content);
      }
      ensure(contents.every((content) => manifest.resources.targets.some((target) => target.contentId === content.id)), 'Reset refused: the course contains resources outside the ownership manifest.');
      const assessments = list(await owner.request('GET', `/v1/assessments/course/${manifest.resources.courseId}`));
      ensure(assessments.every((assessment) => manifest.resources.targets.some((target) => target.contentId === assessment.contentId)), 'Reset refused: assessment ownership is outside the manifest.');
      for (const target of manifest.resources.targets) {
        const matches = assessments.filter((assessment) => assessment.contentId === target.contentId);
        ensure(matches.length <= 1 && (!target.assessmentId || matches.some((assessment) => assessment.id === target.assessmentId)), 'Reset refused: assessment ownership does not match its content.');
        if (!target.assessmentId && matches.length) { target.assessmentId = text(matches[0].id); await persist(manifest); }
      }
      for (const target of [...manifest.resources.targets].reverse()) {
        if (!target.contentId || !contents.some((content) => content.id === target.contentId)) continue;
        if (target.assessmentId) {
          const state = object(await owner.request('GET', `/v1/assessments/${target.assessmentId}/authoring-state`));
          if (state.published) await owner.request('POST', `/v1/assessments/${target.assessmentId}/revisions/unpublish`, {
            expectedRevisionId: text(object(state.published).revisionId), expectedAssessmentVersion: state.assessmentVersion, idempotencyKey: `cgs-reset-${manifest.runId}-${target.key}`,
          });
        }
        await owner.request('DELETE', contentPath(manifest, target));
        result.removed.push(`content ${target.key}`);
      }
      if (course.status === 'Published') await owner.request('POST', `${coursePath(manifest)}:unpublish`);
      await owner.request('DELETE', coursePath(manifest));
      result.removed.push('owned course');
      await store.remove();
    } catch (error) {
      result.failures.push(diagnostic(error));
      manifest.diagnostic = `Reset incomplete: ${diagnostic(error)}`;
      await persist(manifest);
    }
    return result;
  }

  async function prepare(input: PrepareGradingScenarioInput) {
    requireCodeScenario(input.scenarioKey);
    const targets = selectCodeTargets(input.targetKeys);
    const requested = codeCheckpoint(input.checkpoint);
    ensure(requested !== 'empty', 'Select an actionable Code checkpoint.');
    const apiBaseUrl = localOrigin(input.apiBaseUrl);
    const webBaseUrl = localOrigin(input.webBaseUrl);
    return store.locked(async () => {
      let manifest = await store.read();
      if (manifest) {
        ensure(manifest.environment.apiBaseUrl === apiBaseUrl && manifest.environment.webBaseUrl === webBaseUrl, 'Code scenario environment changed; reset its recorded environment first.');
        if (input.fresh) {
          const reset = await resetOwned(manifest);
          ensure(reset.failures.length === 0, `Reset failed: ${reset.failures.join('; ')}`);
          manifest = null;
        } else ensure(isDeepStrictEqual(manifest.resources.targets.map((target) => target.key), targets), 'Code target selection changed; explicitly recreate the owned scenario.');
      }
      manifest ??= createCodeManifest(targets, apiBaseUrl, webBaseUrl);
      await persist(manifest);
      const progress: string[] = [];
      const note = (message: string) => { progress.push(message); input.onProgress?.(message); };
      try {
        note('Authenticating isolated Code Members.');
        const sessions = {} as Record<CodePersonaKey, CodeScenarioApi>;
        for (const key of CODE_PERSONAS) { sessions[key] = await connect(manifest, key, true); await persist(manifest); }
        const owner = sessions.instructor;
        if (!manifest.resources.courseId) {
          const existing = list(await owner.request('GET', `/v1/courses?q=${encodeURIComponent(manifest.marker)}`)).filter((course) => course.title === `[${manifest.marker}] Basic coding`);
          ensure(existing.length <= 1, 'Ambiguous owned course recovery.');
          const course = existing[0] ?? object(await owner.request('POST', '/v1/courses', { title: `[${manifest.marker}] Basic coding`, slug: manifest.marker }));
          manifest.resources.courseId = text(course.id); manifest.resources.courseSlug = text(course.slug); await persist(manifest);
        }
        ownsCourse(manifest, object(await owner.request('GET', coursePath(manifest))));
        if (manifest.checkpoint === 'empty') {
          note('Preparing the selected Code drafts.');
          for (const target of manifest.resources.targets) {
            if (!target.contentId) {
              const matches = list(await owner.request('GET', `${coursePath(manifest)}/content`)).filter((content) => content.slug === target.key);
              ensure(matches.length <= 1, 'Ambiguous owned Code content recovery.');
              const content = matches[0] ?? object(await owner.request('POST', `${coursePath(manifest)}/content`, { programId: manifest.resources.courseId, title: `[${manifest.marker}] Addition ${target.key}`, slug: target.key, type: 'Code', visibility: 'Public', isRequired: true }));
              target.contentId = text(content.id); target.contentSlug = text(content.slug); ownsContent(manifest, target, content); await persist(manifest);
            }
            const path = `${contentPath(manifest, target)}/authoring`;
            const draft = object(await owner.request('GET', path));
            await owner.request('PUT', path, { revision: draft.revision, payload: { ...object(draft.payload), jsonBody: createCoreCodingDefinition(target.key, `${manifest.marker}-private-${target.key}`) } });
          }
          manifest.checkpoint = 'authoring-ready'; await persist(manifest);
        }
        if (requested === 'learner-ready' && manifest.checkpoint !== 'learner-ready') {
          note('Publishing Code revisions and checking the official worker.');
          await checkAssets(webBaseUrl);
          for (const target of manifest.resources.targets) {
            if (!target.revisionId) {
              const path = `${contentPath(manifest, target)}/authoring`;
              const draft = object(await owner.request('GET', path));
              await owner.request('POST', `${path}/publish`, { revision: draft.revision });
              const assessment = list(await owner.request('GET', `/v1/assessments/course/${manifest.resources.courseId}`)).find((entry) => entry.contentId === target.contentId);
              target.assessmentId = text(assessment?.id);
              const state = object(await owner.request('GET', `/v1/assessments/${target.assessmentId}/authoring-state`));
              ensure(state.publishedMatchesDraft === true, 'The Code publication did not freeze the current draft.');
              target.revisionId = text(object(state.published).revisionId); await persist(manifest);
            }
            if (!target.workerVerified) {
              if (!target.testRunId) {
                const run = object(await owner.request('POST', `/v1/assessments/${target.assessmentId}/test-runs`, { revisionId: target.revisionId, personaKey: 'code-worker-preflight', personaDisplayName: 'Code worker preflight', idempotencyKey: `cgs-probe-${manifest.runId}-${target.key}` }));
                target.testRunId = text(run.testRunId); await persist(manifest);
              }
              const response = { schemaVersion: 1, contentType: 'coding-assignment', payloadSchema: 'code-files', payload: { files: { [CORE_SOURCE_PATH]: { content: coreCodingSolution(target.key, true), encoding: 'text' } } } };
              const result = await owner.request('POST', `/v1/assessments/test-runs/${target.testRunId}/submit`, { response, idempotencyKey: `cgs-probe-submit-${manifest.runId}-${target.key}`, expectedDraftVersion: null });
              workerResult(result, target); target.workerVerified = true; await persist(manifest);
            }
          }
          const course = object(await owner.request('GET', coursePath(manifest)));
          if (course.status !== 'Published') {
            if (course.status === 'Draft') await owner.request('POST', `${coursePath(manifest)}:submit`);
            await owner.request('POST', `${coursePath(manifest)}:approve`);
            await owner.request('POST', `${coursePath(manifest)}:publish`);
          }
          note('Enrolling both learners without starting or submitting their activities.');
          for (const key of ['learnerA', 'learnerB'] as const) {
            const persona = manifest.personas[key];
            await owner.request('POST', `${coursePath(manifest)}/users/${text(persona.userId)}`);
            const enrollment = object(await sessions[key].request('POST', '/api/learning/enrollments', { courseId: manifest.resources.courseId, userId: persona.userId, cohortId: null }));
            ensure(enrollment.courseId === manifest.resources.courseId && enrollment.userId === persona.userId, 'The enrollment response belongs to another course/learner.');
            persona.enrollmentId = text(enrollment.id); await persist(manifest);
          }
          manifest.checkpoint = 'learner-ready'; await persist(manifest);
        }
        manifest.diagnostic = null;
        const result = await verifyManifest(manifest);
        ensure(result.state.health === 'ready', result.state.diagnostic ?? 'Code live verification failed.');
        return { ...result, progress };
      } catch (error) { manifest.diagnostic = diagnostic(error); await persist(manifest); throw error; }
    });
  }

  return {
    prepare,
    async inspect(key: string) { requireCodeScenario(key); return codeScenarioState(await store.read()); },
    async verify(key: string) {
      requireCodeScenario(key);
      return store.locked(async () => {
        const manifest = await store.read();
        if (!manifest) return { state: codeScenarioState(null), progress: [] };
        try { return await verifyManifest(manifest); }
        catch (error) { manifest.diagnostic = diagnostic(error); await persist(manifest); return { state: codeScenarioState(manifest), progress: [] }; }
      });
    },
    async reset(key: string): Promise<GradingScenarioResetResult> {
      requireCodeScenario(key);
      return store.locked(async () => {
        const manifest = await store.read();
        return manifest ? resetOwned(manifest) : { scenario: key, removed: [], skipped: ['No owned manifest.'], failures: [] };
      });
    },
  };
}
