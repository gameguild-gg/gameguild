import 'server-only';

import { isDeepStrictEqual } from 'node:util';
import type { GradingScenarioCheck, GradingScenarioLink, GradingScenarioResetResult, GradingScenarioState, PrepareGradingScenarioInput } from '../../contracts';
import { CODE_LEARNERS, CODE_PERSONAS, CODE_PERSONA_LABELS, CODE_SCENARIO_KEY, codeCheckpoint, codeStaffReviewScope, codeStaffReviewSelection, list, localOrigin, object, requireCodeScenario, selectCodeTargets, text, type CodeManifest, type CodePersonaKey, type CodeTargetResources } from './contracts';
import { CORE_SOURCE_PATH, coreCodingSolution, createCoreCodingDefinition } from './fixtures.mjs';
import type { CodeScenarioApi, CodeScenarioDependencies, CodeStaffReviewOperation } from './ports';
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
        links.push({ key: `${target.key}:grader`, label: 'SpeedGrader', audience: 'Instructor and staff reviewer', targetKey: target.key, href: `${base}/speedgrader/assessments/${target.assessmentId}?course=${slug}` });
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
      label: CODE_PERSONA_LABELS[key],
      email: manifest.personas[key].email, username: manifest.personas[key].username, password: manifest.personas[key].password, userId: manifest.personas[key].userId,
    })) : [],
    links, checks,
  };
}

export function createCodeScenarioLifecycle(dependencies: CodeScenarioDependencies) {
  const { store, connect, connectAccessTenant, setStaffReview, checkAssets } = dependencies;
  const persist = async (manifest: CodeManifest) => { manifest.updatedAt = new Date().toISOString(); await store.write(manifest); };

  async function ownedGradeGroup(manifest: CodeManifest, owner: CodeScenarioApi) {
    const groups = list(await owner.request('GET', `/v1/assessments/course/${text(manifest.resources.courseId)}/groups`));
    const matches = groups.filter(group => group.name === `[${manifest.marker}] Basic coding gradebook`);
    ensure(matches.length <= 1, 'Ambiguous owned basic gradebook group.');
    const group = matches[0] ?? null;
    ensure(groups.length === matches.length && (!group || group.courseId === manifest.resources.courseId),
      'Gradebook group ownership is outside the manifest.');
    ensure(!manifest.resources.assessmentGroupId || !group || group.id === manifest.resources.assessmentGroupId,
      'The recorded basic gradebook group identity changed.');
    return group;
  }

  async function ownedGradeAssessments(manifest: CodeManifest, owner: CodeScenarioApi) {
    const assessments = list(await owner.request('GET', `/v1/assessments/course/${text(manifest.resources.courseId)}`));
    ensure(assessments.length === manifest.resources.targets.length && manifest.resources.targets.every(target =>
      assessments.filter(assessment => assessment.id === target.assessmentId && assessment.contentId === target.contentId).length === 1),
    'Basic gradebook assessment ownership does not match the selected content.');
    return assessments;
  }

  async function prepareGradeGroup(manifest: CodeManifest, owner: CodeScenarioApi) {
    let group = await ownedGradeGroup(manifest, owner);
    ensure(group !== null || manifest.resources.assessmentGroupId === null, 'The recorded basic gradebook group is missing; refusing replacement.');
    const assessments = await ownedGradeAssessments(manifest, owner);
    ensure(assessments.every(assessment => assessment.assessmentGroupId == null || assessment.assessmentGroupId === group?.id),
      'Refusing to replace a foreign assessment group placement.');
    group ??= object(await owner.request('POST', '/v1/assessments/groups', {
      courseId: manifest.resources.courseId, name: `[${manifest.marker}] Basic coding gradebook`, weightPercent: 10000, order: 0,
    }));
    ensure(group.courseId === manifest.resources.courseId && group.name === `[${manifest.marker}] Basic coding gradebook` &&
      group.weightPercent === 10000 && group.order === 0, 'The basic gradebook group has unexpected configuration.');
    manifest.resources.assessmentGroupId = text(group.id);
    await persist(manifest);
    for (const assessment of assessments) {
      if (assessment.assessmentGroupId === group.id) continue;
      const placed = object(await owner.request('PUT', `/v1/assessments/${text(assessment.id)}/group`, { assessmentGroupId: group.id }));
      ensure(placed.id === assessment.id && placed.contentId === assessment.contentId && placed.assessmentGroupId === group.id,
        'The basic gradebook placement response belongs to another assessment/group.');
    }
    await verifyGradeGroup(manifest, owner);
  }

  async function verifyGradeGroup(manifest: CodeManifest, owner: CodeScenarioApi) {
    const group = await ownedGradeGroup(manifest, owner);
    ensure(group !== null && group.id === manifest.resources.assessmentGroupId && group.weightPercent === 10000 && group.order === 0,
      'The owned basic gradebook group is missing or has unexpected configuration.');
    const assessments = await ownedGradeAssessments(manifest, owner);
    ensure(assessments.every(assessment => assessment.assessmentGroupId === group.id), 'A selected assessment is outside the basic gradebook group.');
  }

  async function staffCapabilities(manifest: CodeManifest) {
    const reviewer = await connect(manifest, 'staffReviewer', false);
    const capabilities = object(await reviewer.request('GET', `${coursePath(manifest)}/access/capabilities`));
    ensure(capabilities.courseId === manifest.resources.courseId && capabilities.courseExists === true && capabilities.isTenantMember === true &&
      capabilities.isOwner === false && capabilities.hasActiveEnrollment === false && capabilities.canLearn === false &&
      capabilities.canEdit === false && capabilities.canPublish === false && typeof capabilities.canReviewAsStaff === 'boolean',
    'The staff reviewer is not the recorded review-only unenrolled Member.');
    return capabilities.canReviewAsStaff;
  }

  async function prepareStaffReviewer(manifest: CodeManifest) {
    const allowed = await staffCapabilities(manifest);
    ensure(manifest.resources.staffReviewGrant || !allowed, 'An unrecorded staff review grant is outside scenario ownership.');
    if (!manifest.resources.staffReviewGrant) {
      manifest.resources.staffReviewGrant = true;
      await persist(manifest);
    }
    if (!allowed) await setStaffReview(manifest, true);
    ensure(await staffCapabilities(manifest), 'The staff review grant did not become effective.');
  }

  async function revokeStaffReviewer(manifest: CodeManifest, result: GradingScenarioResetResult) {
    if (!manifest.resources.staffReviewGrant) return;
    if (await staffCapabilities(manifest)) await setStaffReview(manifest, false);
    ensure(!await staffCapabilities(manifest), 'The staff review permission remains effective after revoke.');
    manifest.resources.staffReviewGrant = false;
    await persist(manifest);
    result.removed.push('revoked owned staff review permission');
  }

  async function ownsAccessTenant(manifest: CodeManifest, owner: CodeScenarioApi, tenant: Record<string, unknown>) {
    const marker = `${manifest.marker}-access`;
    ensure(tenant.id === manifest.resources.accessTenantId && tenant.id !== manifest.environment.tenantId &&
      tenant.name === marker && tenant.slug === marker && tenant.adminEmail === manifest.personas.instructor.email && tenant.isDefault === false,
    'Access tenant ownership does not match the manifest.');
    const memberships = list(object(await owner.request('GET', `/v1/users/${text(manifest.personas.instructor.userId)}/memberships`)).memberships)
      .filter(member => member.tenantId === tenant.id);
    ensure(memberships.length === 1 && memberships[0]?.role === 'Owner' && memberships[0].isActive === true,
      'The recorded instructor does not own this access tenant.');
  }

  async function recoverAccessTenant(manifest: CodeManifest, owner: CodeScenarioApi) {
    if (!manifest.resources.accessTenantId) {
      const marker = `${manifest.marker}-access`;
      const matches = list(object(await owner.request('GET', `/v1/tenants?searchTerm=${encodeURIComponent(marker)}&page=1&pageSize=100`)).items)
        .filter(tenant => tenant.slug === marker);
      ensure(matches.length <= 1, 'Ambiguous access tenant recovery.');
      if (!matches.length) return null;
      manifest.resources.accessTenantId = text(matches[0].id);
      await ownsAccessTenant(manifest, owner, matches[0]);
      await persist(manifest);
    }
    const tenant = object(await owner.request('GET', `/v1/tenants/${text(manifest.resources.accessTenantId)}`));
    await ownsAccessTenant(manifest, owner, tenant);
    return tenant;
  }

  async function verifyAccessMember(manifest: CodeManifest) {
    const learner = await connectAccessTenant(manifest, 'learnerA');
    const matches = list(object(await learner.request('GET', `/v1/users/${text(manifest.personas.learnerA.userId)}/memberships`)).memberships)
      .filter(member => member.tenantId === manifest.resources.accessTenantId);
    ensure(matches.length === 1 && matches[0]?.membershipId === manifest.resources.accessMembershipId &&
      matches[0].role === 'Member' && matches[0].isActive === true && matches[0].tenantIsActive === true,
    'The other-tenant identity is not the recorded active Member.');
  }

  async function prepareAccessTenant(manifest: CodeManifest, owner: CodeScenarioApi) {
    let tenant = await recoverAccessTenant(manifest, owner);
    if (!tenant) {
      const marker = `${manifest.marker}-access`;
      tenant = object(await owner.request('POST', '/v1/tenants', { name: marker, slug: marker, adminEmail: manifest.personas.instructor.email }));
      manifest.resources.accessTenantId = text(tenant.id);
      await persist(manifest);
      tenant = await recoverAccessTenant(manifest, owner);
    }
    ensure(tenant?.isActive === true && tenant.isArchived === false, 'The owned access tenant is not active.');
    const scopedOwner = await connectAccessTenant(manifest, 'instructor');
    const path = `/v1/users/${text(manifest.personas.learnerA.userId)}/memberships`;
    // Membership discovery is a self-read, not an operator read of another user.
    const learner = await connect(manifest, 'learnerA', false);
    const matches = list(object(await learner.request('GET', path)).memberships).filter(member => member.tenantId === manifest.resources.accessTenantId);
    ensure(matches.length <= 1, 'Ambiguous access Member recovery.');
    if (!matches.length) {
      ensure(!manifest.resources.accessMembershipId, 'The recorded access membership is missing; refusing replacement.');
      const result = object(await scopedOwner.request('POST', path, { tenantId: manifest.resources.accessTenantId, role: 'Member', requiresAcceptance: false }));
      ensure(result.success === true, 'The access membership was not created.');
      manifest.resources.accessMembershipId = text(result.memberId);
    } else {
      ensure(matches[0]?.role === 'Member' && matches[0].isActive === true, 'The existing access membership is not an active Member.');
      const id = text(matches[0].membershipId);
      ensure(!manifest.resources.accessMembershipId || manifest.resources.accessMembershipId === id, 'The access membership identity changed.');
      manifest.resources.accessMembershipId = id;
    }
    await persist(manifest);
    await verifyAccessMember(manifest);
  }

  async function archiveAccessTenant(manifest: CodeManifest, owner: CodeScenarioApi, result: GradingScenarioResetResult) {
    const tenant = await recoverAccessTenant(manifest, owner);
    if (!tenant) return;
    const path = `/v1/tenants/${text(manifest.resources.accessTenantId)}`;
    if (tenant.isArchived !== true) await owner.request('DELETE', path, { reason: `Reset owned ${manifest.marker} access fixture.` });
    const archived = object(await owner.request('GET', path));
    await ownsAccessTenant(manifest, owner, archived);
    ensure(archived.isArchived === true && archived.isActive === false, 'The owned access tenant did not archive.');
    result.removed.push('archived owned access tenant (record retained)');
  }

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
      await check('Owned basic gradebook group', async () => { await verifyGradeGroup(manifest, owner); });
      await check('Staff reviewer: scoped review only', async () => {
        ensure(manifest.resources.staffReviewGrant && await staffCapabilities(manifest), 'The recorded staff review grant is not effective.');
      });
      await check('Other-tenant Member', async () => {
        const tenant = await recoverAccessTenant(manifest, owner);
        ensure(tenant?.isActive === true && tenant.isArchived === false, 'The owned access tenant is not active.');
        await verifyAccessMember(manifest);
      });
      await check('Published course and matching browser artifacts', async () => {
        ensure(object(await owner.request('GET', coursePath(manifest))).status === 'Published', 'The course is not published.');
        await checkAssets(manifest.environment.webBaseUrl);
      });
      for (const key of CODE_LEARNERS) {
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
    const result: GradingScenarioResetResult = { scenario: CODE_SCENARIO_KEY, removed: [], skipped: ['Persona accounts and archived tenant records are retained; only scenario-owned active resources are reset.'], failures: [] };
    if (!manifest.resources.courseId && !manifest.personas.instructor.userId) { await store.remove(); return result; }
    const owner = await connect(manifest, 'instructor', false);
    if (!manifest.resources.courseId) {
      // The create may have committed before its response/manifest was saved.
      const matches = list(await owner.request('GET', `/v1/courses?q=${encodeURIComponent(manifest.marker)}`)).filter((course) => course.title === `[${manifest.marker}] Basic coding` && course.creatorId === manifest.personas.instructor.userId);
      ensure(matches.length <= 1, 'Reset refused: ambiguous Code course ownership.');
      if (!matches.length) {
        try { await archiveAccessTenant(manifest, owner, result); await store.remove(); }
        catch (error) { result.failures.push(diagnostic(error)); manifest.diagnostic = diagnostic(error); await persist(manifest); }
        return result;
      }
      manifest.resources.courseId = text(matches[0].id);
      manifest.resources.courseSlug = text(matches[0].slug);
      await persist(manifest);
    }
    const course = object(await owner.request('GET', coursePath(manifest)));
    ownsCourse(manifest, course);
    try {
      // Validate all remote ownership before the first destructive command.
      await recoverAccessTenant(manifest, owner);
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
      ensure(assessments.every((assessment) => manifest.resources.targets.some((target) => target.contentId !== null && target.contentId === assessment.contentId)), 'Reset refused: assessment ownership is outside the manifest.');
      for (const target of manifest.resources.targets) {
        const matches = assessments.filter((assessment) => assessment.contentId === target.contentId);
        // Content deletion removes both resources from active API reads; only that absent pair is resumable.
        const deletedPair = matches.length === 0 && !contents.some((content) => content.id === target.contentId);
        ensure(matches.length <= 1 && (!target.assessmentId || matches.some((assessment) => assessment.id === target.assessmentId) || deletedPair), 'Reset refused: assessment ownership does not match its content.');
        if (!target.assessmentId && matches.length) { target.assessmentId = text(matches[0].id); await persist(manifest); }
      }
      const group = await ownedGradeGroup(manifest, owner);
      if (group && !manifest.resources.assessmentGroupId) {
        manifest.resources.assessmentGroupId = text(group.id);
        await persist(manifest);
      }
      ensure(assessments.every(assessment => assessment.assessmentGroupId == null || assessment.assessmentGroupId === manifest.resources.assessmentGroupId),
        'Reset refused: assessment group placement is outside the manifest.');
      await revokeStaffReviewer(manifest, result);
      await archiveAccessTenant(manifest, owner, result);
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
      if (group) {
        await owner.request('DELETE', `/v1/assessments/groups/${text(group.id)}`);
        ensure(await ownedGradeGroup(manifest, owner) === null, 'The owned basic gradebook group remains after deletion.');
        result.removed.push('owned basic gradebook group');
      }
      manifest.resources.assessmentGroupId = null;
      await persist(manifest);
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
          note('Preparing the owned basic gradebook group.');
          await prepareGradeGroup(manifest, owner);
          const course = object(await owner.request('GET', coursePath(manifest)));
          if (course.status !== 'Published') {
            if (course.status === 'Draft') await owner.request('POST', `${coursePath(manifest)}:submit`);
            await owner.request('POST', `${coursePath(manifest)}:approve`);
            await owner.request('POST', `${coursePath(manifest)}:publish`);
          }
          note('Enrolling learner personas without starting or submitting their activities.');
          for (const key of CODE_LEARNERS) {
            const persona = manifest.personas[key];
            await owner.request('POST', `${coursePath(manifest)}/users/${text(persona.userId)}`);
            const enrollment = object(await sessions[key].request('POST', '/api/learning/enrollments', { courseId: manifest.resources.courseId, userId: persona.userId, cohortId: null }));
            ensure(enrollment.courseId === manifest.resources.courseId && enrollment.userId === persona.userId, 'The enrollment response belongs to another course/learner.');
            persona.enrollmentId = text(enrollment.id); await persist(manifest);
          }
          note('Preparing the recorded other-tenant Member access fixture.');
          await prepareAccessTenant(manifest, owner);
          note('Preparing the distinct review-only staff Member.');
          await prepareStaffReviewer(manifest);
          manifest.checkpoint = 'learner-ready'; await persist(manifest);
        }
        manifest.diagnostic = null;
        const result = await verifyManifest(manifest);
        ensure(result.state.health === 'ready', result.state.diagnostic ?? 'Code live verification failed.');
        return { ...result, progress };
      } catch (error) { manifest.diagnostic = diagnostic(error); await persist(manifest); throw error; }
    });
  }

  const setStaffReviewAccess: CodeStaffReviewOperation = async (input, webBaseUrl) => {
    const selection = codeStaffReviewSelection(input);
    const origin = localOrigin(webBaseUrl);
    return store.locked(async () => {
      const manifest = await store.read();
      ensure(manifest !== null && manifest.checkpoint === 'learner-ready', 'Staff access requires the prepared learner-ready Code fixture.');
      ensure(manifest.environment.webBaseUrl === origin, 'The staff access request origin does not match its owned scenario.');
      codeStaffReviewScope(manifest);
      try {
        const owner = await connect(manifest, 'instructor', false);
        ownsCourse(manifest, object(await owner.request('GET', coursePath(manifest))));
        if (await staffCapabilities(manifest) !== selection.enabled) await setStaffReview(manifest, selection.enabled);
        ensure(await staffCapabilities(manifest) === selection.enabled, 'The staff access mutation did not become effective.');
        // Temporary denial never relinquishes the owned intent needed by reset.
        return await verifyManifest(manifest);
      } catch (error) { manifest.diagnostic = diagnostic(error); await persist(manifest); throw error; }
    });
  };

  return {
    prepare,
    setStaffReviewAccess,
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
