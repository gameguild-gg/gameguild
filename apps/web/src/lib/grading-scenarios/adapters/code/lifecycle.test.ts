// @vitest-environment node
import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { createCodeScenarioLifecycle } from './lifecycle.server';
import { createCodeManifest } from './storage.server';
import { CODE_PERSONAS, codeStaffReviewScope, object, type CodeManifest, type CodePersonaKey } from './contracts';
import type { CodeScenarioApi } from './ports';

function fixture() {
  let manifest: CodeManifest | null = null;
  let course: Record<string, unknown> | null = null;
  const contents: Record<string, unknown>[] = [];
  const drafts = new Map<string, Record<string, unknown>>();
  const assessments: Record<string, unknown>[] = [];
  const groups: Record<string, unknown>[] = [];
  const runs = new Map<string, Record<string, unknown>>();
  const members = new Map<CodePersonaKey, string>();
  const tenantId = randomUUID();
  const accessTenant = { id: randomUUID(), name: '', slug: '', adminEmail: '', isDefault: false, isActive: true, isArchived: false };
  const accessMembershipId = randomUUID();
  let accessMemberCreated = false;
  const identities = Object.fromEntries(CODE_PERSONAS.map((key) => [key, randomUUID()]));
  const calls: { key: CodePersonaKey; method: string; path: string }[] = [];
  const staff = { granted: false, canEdit: false, canPublish: false, canLearn: false, isOwner: false, hasActiveEnrollment: false };
  const faults = { worker: false, cleanup: false, archive: false, lostTenantReceipt: false, memberRole: false, lostMembershipReceipt: false, missingOwner: false,
    grant: false, revoke: false, lostGrantReceipt: false, lostRevokeReceipt: false, stickyRevoke: false,
    lostGroupReceipt: false, lostPlacementReceipt: false, groupDelete: false, lostGroupDeleteReceipt: false, stickyGroupDelete: false };
  const request = (key: CodePersonaKey): CodeScenarioApi['request'] => async (method, path, body) => {
    calls.push({ key, method, path });
    const value = body === undefined ? {} : object(body);
    if (path === `/v1/courses/${course?.id}/access/capabilities`) {
      expect(key).toBe('staffReviewer');
      return { courseId: course?.id, courseExists: true, isTenantMember: true, ...staff, canReviewAsStaff: staff.granted };
    }
    if (path === '/v1/tenants' && method === 'POST') {
      Object.assign(accessTenant, value);
      if (faults.lostTenantReceipt) throw new Error('lost tenant receipt');
      return accessTenant;
    }
    if (path.startsWith('/v1/tenants?')) return { items: accessTenant.slug ? [accessTenant] : [] };
    if (path === `/v1/tenants/${accessTenant.id}`) {
      if (method === 'DELETE') {
        if (faults.archive) throw new Error('archive unavailable');
        accessTenant.isArchived = true; accessTenant.isActive = false;
      }
      return accessTenant;
    }
    if (path === `/v1/users/${identities.instructor}/memberships`) return { memberships: accessTenant.slug && !faults.missingOwner ? [{ tenantId: accessTenant.id, membershipId: randomUUID(), role: 'Owner', isActive: true, tenantIsActive: accessTenant.isActive }] : [] };
    if (path === `/v1/users/${identities.learnerA}/memberships`) {
      if (method === 'POST') {
        expect(key).toBe('instructor');
        expect(value).toEqual({ tenantId: accessTenant.id, role: 'Member', requiresAcceptance: false }); accessMemberCreated = true;
        if (faults.lostMembershipReceipt) throw new Error('lost membership receipt');
        return { success: true, memberId: accessMembershipId };
      }
      expect(key).toBe('learnerA');
      return { memberships: accessMemberCreated ? [{ tenantId: accessTenant.id, membershipId: accessMembershipId, role: faults.memberRole ? 'Admin' : 'Member', isActive: true, tenantIsActive: accessTenant.isActive }] : [] };
    }
    if (path === '/v1/courses' || path.startsWith('/v1/courses?q=')) {
      if (method === 'POST') { course = { ...value, id: randomUUID(), creatorId: identities.instructor, status: 'Draft' }; return course; }
      return course ? [course] : [];
    }
    if (path === `/v1/courses/${course?.id}`) {
      if (method === 'DELETE') { if (faults.cleanup) throw new Error('delete unavailable'); course = null; return null; }
      return course;
    }
    if (path.match(/:(submit|approve|publish|unpublish)$/)) {
      if (course) course.status = path.endsWith(':publish') ? 'Published' : 'Draft';
      return course;
    }
    if (path.endsWith('/content')) {
      if (method === 'POST') {
        const content = { ...value, id: randomUUID() }; contents.push(content);
        drafts.set(String(content.id), { revision: 1, payload: { jsonBody: {} } }); return content;
      }
      return contents;
    }
    const content = contents.find((entry) => path.includes(String(entry.id)));
    if (content && path.endsWith(`/content/${content.id}`)) {
      if (method === 'DELETE') {
        contents.splice(contents.indexOf(content), 1);
        for (const linked of assessments.filter(entry => entry.contentId === content.id)) assessments.splice(assessments.indexOf(linked), 1);
        return null;
      }
      return content;
    }
    if (content && path.endsWith('/authoring')) {
      if (method === 'PUT') { drafts.set(String(content.id), { ...value, revision: 2 }); }
      return drafts.get(String(content.id));
    }
    if (content && path.endsWith('/authoring/publish')) {
      if (!assessments.some((entry) => entry.contentId === content.id)) assessments.push({ id: randomUUID(), contentId: content.id });
      return {};
    }
    if (path.endsWith('/groups') && method === 'GET') return groups;
    if (path === '/v1/assessments/groups' && method === 'POST') {
      expect(key).toBe('instructor');
      expect(value).toEqual({ courseId: course?.id, name: `[${manifest?.marker}] Basic coding gradebook`, weightPercent: 10000, order: 0 });
      const group = { ...value, id: randomUUID() }; groups.push(group);
      if (faults.lostGroupReceipt) throw new Error('lost group receipt');
      return group;
    }
    const group = groups.find(entry => path === `/v1/assessments/groups/${entry.id}`);
    if (group && method === 'DELETE') {
      expect(key).toBe('instructor');
      if (faults.groupDelete) throw new Error('group delete unavailable');
      if (!faults.stickyGroupDelete) {
        groups.splice(groups.indexOf(group), 1);
        for (const entry of assessments) if (entry.assessmentGroupId === group.id) entry.assessmentGroupId = null;
      }
      if (faults.lostGroupDeleteReceipt) throw new Error('lost group delete receipt');
      return null;
    }
    const assessment = assessments.find(entry => path === `/v1/assessments/${entry.id}/group`);
    if (assessment && method === 'PUT') {
      expect(key).toBe('instructor');
      expect(manifest?.resources.assessmentGroupId).toBe(value.assessmentGroupId);
      expect(groups.some(entry => entry.id === value.assessmentGroupId)).toBe(true);
      assessment.assessmentGroupId = value.assessmentGroupId;
      if (faults.lostPlacementReceipt) throw new Error('lost placement receipt');
      return assessment;
    }
    if (path.includes('/assessments/course/')) return assessments;
    if (path.endsWith('/authoring-state')) return { assessmentVersion: 1, publishedMatchesDraft: true, published: { revisionId: String(assessments.find((entry) => path.includes(String(entry.id)))?.id) } };
    if (path.endsWith('/revisions/unpublish')) return {};
    if (path.includes('/users/')) { const learner = CODE_PERSONAS.find((candidate) => path.includes(identities[candidate]!)); if (learner) members.set(learner, members.get(learner) ?? randomUUID()); return {}; }
    if (path === '/api/learning/enrollments') {
      expect(method).toBe('POST');
      expect(value).toEqual({ courseId: course?.id, userId: identities[key], cohortId: null });
      return { id: members.get(key), courseId: course?.id, userId: identities[key] };
    }
    if (path.startsWith('/api/learning/enrollments/')) return { id: members.get(key), courseId: course?.id, userId: identities[key], status: 'Active' };
    if (path.endsWith('/me/progress')) return { courseId: course?.id, userId: identities[key], enrollmentId: members.get(key) };
    if (path.endsWith('/test-runs')) {
      const id = randomUUID(); const run = { testRunId: id, definitionRevisionId: value.revisionId, execution: { submittedResponse: null } };
      runs.set(id, run); return run;
    }
    const run = [...runs.values()].find((entry) => path.includes(String(entry.testRunId)));
    if (run) {
      if (method === 'POST') {
        if (faults.worker) throw new Error('trusted worker unavailable');
        run.execution = { submittedResponse: value.response, instructorVisibleResult: { items: [{ itemId: 'code', reviewMethod: 'AutomatedReview', score: 10000, maxScore: 10000 }] } };
      }
      return run;
    }
    throw new Error(`Unexpected fixture request: ${method} ${path}`);
  };
  const store = {
    read: async () => manifest ? structuredClone(manifest) : null,
    write: async (value: CodeManifest) => { manifest = structuredClone(value); },
    remove: vi.fn(async () => { manifest = null; }),
    locked: async <T,>(work: () => Promise<T>) => work(),
  };
  const connect = vi.fn(async (value: CodeManifest, key: CodePersonaKey, create: boolean) => {
    if (!create && !value.personas[key].userId) throw new Error('A recorded persona is required.');
    value.environment.tenantId ??= tenantId;
    value.personas[key].userId = identities[key]!;
    return { request: request(key) };
  });
  const connectAccessTenant = vi.fn(async (_value: CodeManifest, key: 'instructor' | 'learnerA') => ({ request: request(key) }));
  const setStaffReview = vi.fn(async (value: CodeManifest, enabled: boolean) => {
    const scope = codeStaffReviewScope(value);
    expect(manifest?.resources.staffReviewGrant).toBe(true);
    expect(scope).toEqual({ courseId: course?.id, tenantId, userId: identities.staffReviewer, permission: `Program.${course?.id}.Review` });
    if (enabled ? faults.grant : faults.revoke) throw new Error('staff permission mutation unavailable');
    if (enabled || !faults.stickyRevoke) staff.granted = enabled;
    if (enabled ? faults.lostGrantReceipt : faults.lostRevokeReceipt) throw new Error('lost staff permission receipt');
  });
  const lifecycle = createCodeScenarioLifecycle({ store, connect, connectAccessTenant, setStaffReview, checkAssets: vi.fn(async () => undefined) });
  const input = { scenarioKey: 'basic-coding', targetKeys: ['function', 'standard-io'], checkpoint: 'learner-ready', fresh: false, apiBaseUrl: 'http://localhost:8080', webBaseUrl: 'http://localhost:3000' };
  return { lifecycle, input, calls, connect, connectAccessTenant, setStaffReview, staff, faults, store, contents, groups, assessments, accessTenant, get manifest() { return manifest!; }, get course() { return course!; } };
}

describe('Code lab lifecycle boundaries', () => {
  it('prepares one owned 100-percent grade group for either or both selected families and verifies read-only', async () => {
    for (const targetKeys of [['function'], ['standard-io'], ['function', 'standard-io']]) {
      const f = fixture(); const result = await f.lifecycle.prepare({ ...f.input, targetKeys });
      expect(f.groups).toHaveLength(1);
      expect(f.manifest.resources.assessmentGroupId).toBe(f.groups[0]?.id);
      expect(f.assessments).toHaveLength(targetKeys.length);
      expect(f.assessments.every(entry => entry.assessmentGroupId === f.manifest.resources.assessmentGroupId)).toBe(true);
      expect(result.state.checks).toContainEqual({ name: 'Owned basic gradebook group', ok: true, detail: null });
      f.calls.length = 0;
      await f.lifecycle.prepare({ ...f.input, targetKeys });
      expect((await f.lifecycle.verify('basic-coding')).state.health).toBe('ready');
      expect(f.calls.every(call => call.method === 'GET')).toBe(true);
    }
  });
  it('keeps authoring-only preparation free of groups, placements and academic attempts', async () => {
    const f = fixture(); await f.lifecycle.prepare({ ...f.input, checkpoint: 'authoring-ready' });
    expect(f.manifest.resources.assessmentGroupId).toBeNull();
    expect(f.groups).toEqual([]);
    expect(f.calls.some(call => /\/groups|\/group$|runtime-submissions/.test(call.path))).toBe(false);
  });
  it('recovers a lost group create receipt through exact owned identity without duplicating it', async () => {
    const f = fixture(); f.faults.lostGroupReceipt = true;
    await expect(f.lifecycle.prepare(f.input)).rejects.toThrow('lost group receipt');
    expect(f.manifest.resources.assessmentGroupId).toBeNull();
    expect(f.manifest.checkpoint).toBe('authoring-ready');
    f.faults.lostGroupReceipt = false;
    await f.lifecycle.prepare(f.input);
    expect(f.manifest.resources.assessmentGroupId).toBe(f.groups[0]?.id);
    expect(f.calls.filter(call => call.method === 'POST' && call.path === '/v1/assessments/groups')).toHaveLength(1);
  });
  it('recovers a lost placement receipt by live reads instead of rewriting an already placed assessment', async () => {
    const f = fixture(); f.faults.lostPlacementReceipt = true;
    await expect(f.lifecycle.prepare(f.input)).rejects.toThrow('lost placement receipt');
    expect(f.manifest.resources.assessmentGroupId).not.toBeNull();
    f.faults.lostPlacementReceipt = false;
    await f.lifecycle.prepare(f.input);
    expect(f.calls.filter(call => call.method === 'PUT' && call.path.endsWith('/group'))).toHaveLength(2);
  });
  it('resets an owned group whose creation committed before its receipt was recorded', async () => {
    const f = fixture(); f.faults.lostGroupReceipt = true;
    await expect(f.lifecycle.prepare(f.input)).rejects.toThrow('lost group receipt');
    expect(f.manifest.resources.assessmentGroupId).toBeNull();
    const result = await f.lifecycle.reset('basic-coding');
    expect(result.failures).toEqual([]);
    expect(result.removed).toContain('owned basic gradebook group');
    expect(f.groups).toEqual([]);
    expect(f.store.remove).toHaveBeenCalledOnce();
  });
  it('refuses missing recorded or foreign placements before repeating preparation writes', async () => {
    for (const change of ['missing-group', 'foreign-group', 'foreign-placement']) {
      const f = fixture(); f.faults.lostPlacementReceipt = true;
      await expect(f.lifecycle.prepare(f.input)).rejects.toThrow('lost placement receipt');
      f.faults.lostPlacementReceipt = false;
      if (change === 'missing-group') f.groups.length = 0;
      else if (change === 'foreign-group') Reflect.set(f.groups[0]!, 'id', randomUUID());
      else Reflect.set(f.assessments[0]!, 'assessmentGroupId', randomUUID());
      f.calls.length = 0;
      await expect(f.lifecycle.prepare(f.input)).rejects.toThrow(/group/i);
      expect(f.calls.every(call => call.method === 'GET')).toBe(true);
      expect(f.store.remove).not.toHaveBeenCalled();
    }
  });
  it('fails live verification on changed weight, missing or foreign placement without repairing data', async () => {
    for (const change of ['weight', 'missing-placement', 'foreign-placement', 'missing-group']) {
      const f = fixture(); await f.lifecycle.prepare(f.input);
      if (change === 'weight') Reflect.set(f.groups[0]!, 'weightPercent', 5000);
      else if (change === 'missing-group') f.groups.length = 0;
      else Reflect.set(f.assessments[0]!, 'assessmentGroupId', change === 'missing-placement' ? null : randomUUID());
      f.calls.length = 0;
      const result = await f.lifecycle.verify('basic-coding');
      expect(result.state.health).toBe('unhealthy');
      expect(result.state.checks).toContainEqual(expect.objectContaining({ name: 'Owned basic gradebook group', ok: false }));
      expect(f.calls.every(call => call.method === 'GET')).toBe(true);
    }
  });
  it('refuses ambiguous or foreign group ownership before any destructive command', async () => {
    for (const change of ['duplicate', 'foreign-name', 'foreign-course', 'additional-group', 'foreign-placement']) {
      const f = fixture(); await f.lifecycle.prepare(f.input);
      if (change === 'duplicate') f.groups.push({ ...f.groups[0], id: randomUUID() });
      else if (change === 'foreign-name') Reflect.set(f.groups[0]!, 'name', 'Not a scenario resource');
      else if (change === 'foreign-course') Reflect.set(f.groups[0]!, 'courseId', randomUUID());
      else if (change === 'additional-group') f.groups.push({ id: randomUUID(), courseId: f.course.id, name: 'Foreign' });
      else Reflect.set(f.assessments[0]!, 'assessmentGroupId', randomUUID());
      f.calls.length = 0;
      const result = await f.lifecycle.reset('basic-coding');
      expect(result.failures).toHaveLength(1);
      expect(f.calls.every(call => call.method === 'GET')).toBe(true);
      expect(f.store.remove).not.toHaveBeenCalled();
    }
  });
  it('does not treat a missing recorded assessment as already deleted while its content is still active', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    f.assessments.length = 0;
    f.calls.length = 0;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual([expect.stringMatching(/assessment ownership/i)]);
    expect(f.calls.every(call => call.method === 'GET')).toBe(true);
    expect(f.store.remove).not.toHaveBeenCalled();
  });
  it('does not adopt an unlinked assessment by matching two absent content identities', async () => {
    const f = fixture(); await f.lifecycle.prepare({ ...f.input, checkpoint: 'authoring-ready', targetKeys: ['function'] });
    const partial = structuredClone(f.manifest);
    partial.resources.targets[0]!.contentId = null;
    partial.resources.targets[0]!.contentSlug = null;
    await f.store.write(partial);
    f.contents.length = 0;
    f.assessments.push({ id: randomUUID(), contentId: null });
    f.calls.length = 0;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual([expect.stringMatching(/assessment ownership/i)]);
    expect(f.calls.every(call => call.method === 'GET')).toBe(true);
    expect(f.store.remove).not.toHaveBeenCalled();
  });
  it('retains ownership on failed or ineffective group deletion and verifies absence before deleting the course', async () => {
    for (const fault of ['groupDelete', 'stickyGroupDelete'] as const) {
      const f = fixture(); await f.lifecycle.prepare(f.input); f.faults[fault] = true;
      const courseId = f.course.id;
      const result = await f.lifecycle.reset('basic-coding');
      expect(result.failures).toHaveLength(1);
      expect(f.manifest.resources.assessmentGroupId).not.toBeNull();
      expect(f.store.remove).not.toHaveBeenCalled();
      expect(f.course).not.toBeNull();
      f.faults[fault] = false;
      const recovered = await f.lifecycle.reset('basic-coding');
      expect(recovered.failures).toEqual([]);
      expect(recovered.removed).toContain('owned basic gradebook group');
      expect(f.groups).toEqual([]);
      expect(f.store.remove).toHaveBeenCalledOnce();
      const deletedGroup = f.calls.findIndex(call => call.method === 'DELETE' && call.path.includes('/assessments/groups/'));
      const removedCourse = f.calls.findIndex(call => call.method === 'DELETE' && call.path === `/v1/courses/${courseId}`);
      expect(removedCourse).toBeGreaterThan(deletedGroup);
      expect(f.calls.slice(deletedGroup + 1, removedCourse).some(call => call.method === 'GET' && call.path.endsWith('/groups'))).toBe(true);
    }
  });
  it('retains a lost deletion receipt and completes reset without deleting a group twice', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input); f.faults.lostGroupDeleteReceipt = true;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual(['lost group delete receipt']);
    expect(f.manifest.resources.assessmentGroupId).not.toBeNull();
    expect(f.groups).toEqual([]);
    expect(f.store.remove).not.toHaveBeenCalled();
    f.faults.lostGroupDeleteReceipt = false;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual([]);
    expect(f.calls.filter(call => call.method === 'DELETE' && call.path.includes('/assessments/groups/'))).toHaveLength(1);
    expect(f.store.remove).toHaveBeenCalledOnce();
  });
  it('revokes/restores owned staff access without deleting or rewriting any academic resource', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    const resources = structuredClone(f.manifest.resources);
    const personas = structuredClone(f.manifest.personas);
    f.calls.length = 0;
    const revoked = await f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: false }, f.input.webBaseUrl);
    expect(f.staff.granted).toBe(false);
    expect(f.manifest.resources).toEqual(resources);
    expect(f.manifest.personas).toEqual(personas);
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
    expect(revoked.state.health).toBe('unhealthy');
    expect(revoked.state.checks).toContainEqual(expect.objectContaining({ name: 'Staff reviewer: scoped review only', ok: false }));
    expect(f.calls.every(call => call.method === 'GET')).toBe(true);
    const restored = await f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: true }, f.input.webBaseUrl);
    expect(restored.state.health).toBe('ready');
    expect(f.staff.granted).toBe(true);
    expect(f.manifest.resources).toEqual(resources);
    expect(f.manifest.personas).toEqual(personas);
    expect(f.calls.every(call => call.method === 'GET')).toBe(true);
    expect(f.store.remove).not.toHaveBeenCalled();
    expect(f.setStaffReview.mock.calls.map(([, enabled]) => enabled)).toEqual([true, false, true]);
  });
  it('requires an existing prepared owned fixture and the actual request origin before mutation', async () => {
    const f = fixture();
    await expect(f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: false }, f.input.webBaseUrl)).rejects.toThrow(/prepared/i);
    await f.lifecycle.prepare(f.input); f.setStaffReview.mockClear();
    for (const origin of ['http://localhost:3001', 'https://example.com']) {
      await expect(f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: false }, origin)).rejects.toThrow();
    }
    f.course.title = 'Unowned course';
    await expect(f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: false }, f.input.webBaseUrl)).rejects.toThrow(/ownership/i);
    expect(f.setStaffReview).not.toHaveBeenCalled();
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
  });
  it('keeps owned intent on ineffective or lost revoke and recovers by live capability without repeating it', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input); f.faults.stickyRevoke = true;
    await expect(f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: false }, f.input.webBaseUrl)).rejects.toThrow(/effective/i);
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
    f.faults.stickyRevoke = false; f.faults.lostRevokeReceipt = true;
    await expect(f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: false }, f.input.webBaseUrl)).rejects.toThrow(/lost staff permission receipt/i);
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
    expect(f.manifest.diagnostic).toMatch(/lost staff permission receipt/i);
    f.faults.lostRevokeReceipt = false;
    const mutations = f.setStaffReview.mock.calls.length;
    await f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: false }, f.input.webBaseUrl);
    expect(f.setStaffReview).toHaveBeenCalledTimes(mutations);
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual([]);
    expect(f.store.remove).toHaveBeenCalledOnce();
  });
  it('does not acquire ownership of an unrecorded grant or mutate an authoring-only fixture', async () => {
    const f = fixture(); await f.lifecycle.prepare({ ...f.input, checkpoint: 'authoring-ready' });
    await expect(f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: true }, f.input.webBaseUrl)).rejects.toThrow(/prepared/i);
    expect(f.setStaffReview).not.toHaveBeenCalled();
    await f.lifecycle.prepare(f.input);
    const recorded = await f.store.read(); expect(recorded).not.toBeNull();
    if (!recorded) throw new Error('Expected recorded fixture.');
    recorded.resources.staffReviewGrant = false; await f.store.write(recorded); f.setStaffReview.mockClear();
    await expect(f.lifecycle.setStaffReviewAccess({ scenarioKey: 'basic-coding', enabled: false }, f.input.webBaseUrl)).rejects.toThrow(/intent/i);
    expect(f.setStaffReview).not.toHaveBeenCalled();
  });
  it('prepares only a distinct review-only Member, verifies capabilities and never enrolls staff', async () => {
    const f = fixture();
    const result = await f.lifecycle.prepare(f.input);
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
    expect(f.manifest.personas.staffReviewer.enrollmentId).toBeNull();
    expect(f.setStaffReview).toHaveBeenCalledExactlyOnceWith(expect.anything(), true);
    expect(result.state.checks).toContainEqual({ name: 'Staff reviewer: scoped review only', ok: true, detail: null });
    expect(result.state.personas).toContainEqual(expect.objectContaining({ key: 'staffReviewer', label: 'Staff reviewer' }));
    expect(f.calls.filter(call => call.key === 'staffReviewer' && call.method !== 'GET')).toEqual([]);
    await f.lifecycle.prepare(f.input);
    expect(f.setStaffReview).toHaveBeenCalledTimes(1);
    f.staff.canPublish = true;
    expect((await f.lifecycle.verify('basic-coding')).state.health).toBe('unhealthy');
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
  });
  it('records intent before grant and recovers a lost receipt without issuing another grant', async () => {
    const f = fixture(); f.faults.lostGrantReceipt = true;
    await expect(f.lifecycle.prepare(f.input)).rejects.toThrow('lost staff permission receipt');
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
    expect(f.manifest.checkpoint).toBe('authoring-ready');
    f.faults.lostGrantReceipt = false;
    await expect(f.lifecycle.prepare(f.input)).resolves.toMatchObject({ state: { confirmedCheckpoint: 'learner-ready' } });
    expect(f.setStaffReview).toHaveBeenCalledTimes(1);
  });
  it('refuses an unrecorded grant or unintended staff privileges before a permission mutation', async () => {
    for (const key of ['granted', 'canEdit', 'canPublish', 'canLearn', 'isOwner', 'hasActiveEnrollment'] as const) {
      const f = fixture(); f.staff[key] = true;
      await expect(f.lifecycle.prepare(f.input)).rejects.toThrow(/staff|Staff/);
      expect(f.setStaffReview).not.toHaveBeenCalled();
      expect(f.manifest.resources.staffReviewGrant).toBe(false);
    }
  });
  it('retains the grant intent on rejected mutation and lets reset revoke before deleting anything', async () => {
    const f = fixture(); f.faults.grant = true;
    await expect(f.lifecycle.prepare(f.input)).rejects.toThrow('staff permission mutation unavailable');
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
    f.faults.grant = false;
    await f.lifecycle.prepare(f.input);
    f.faults.revoke = true; f.calls.length = 0;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual(['staff permission mutation unavailable']);
    expect(f.calls.every(call => call.method === 'GET')).toBe(true);
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
    expect(f.store.remove).not.toHaveBeenCalled();
    f.faults.revoke = false;
    const result = await f.lifecycle.reset('basic-coding');
    expect(result.failures).toEqual([]);
    expect(result.removed).toContain('revoked owned staff review permission');
    expect(f.staff.granted).toBe(false);
    expect(f.store.remove).toHaveBeenCalledOnce();
  });
  it('does not trust a successful revoke response without live denial', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    f.faults.stickyRevoke = true; f.calls.length = 0;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual([expect.stringMatching(/staff|Staff/)]);
    expect(f.calls.every(call => call.method === 'GET')).toBe(true);
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
    expect(f.store.remove).not.toHaveBeenCalled();
  });
  it('recovers a lost revoke receipt by live denial while retaining failed cleanup evidence', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input); f.faults.lostRevokeReceipt = true;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual(['lost staff permission receipt']);
    expect(f.manifest.resources.staffReviewGrant).toBe(true);
    expect(f.staff.granted).toBe(false);
    f.faults.lostRevokeReceipt = false;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual([]);
    expect(f.setStaffReview.mock.calls.map(([, enabled]) => enabled)).toEqual([true, false]);
  });
  it('prepares and verifies the recorded other-tenant Member through the same lab, without enrollment', async () => {
    const f = fixture();
    const result = await f.lifecycle.prepare(f.input);
    expect(result.state.checks).toContainEqual({ name: 'Other-tenant Member', ok: true, detail: null });
    expect(f.manifest.resources.accessTenantId).toBe(f.accessTenant.id);
    expect(f.manifest.resources.accessMembershipId).not.toBeNull();
    expect(f.accessTenant.slug).toBe(`${f.manifest.marker}-access`);
    expect(f.calls.filter(call => call.path === '/v1/tenants' && call.method === 'POST')).toHaveLength(1);
    expect(f.calls.filter(call => call.path === '/api/learning/enrollments').some(call => call.key === 'outsider')).toBe(false);
    const count = f.calls.filter(call => call.method !== 'GET').length;
    await f.lifecycle.prepare(f.input);
    expect(f.calls.filter(call => call.method !== 'GET')).toHaveLength(count);
    f.faults.memberRole = true;
    expect((await f.lifecycle.verify('basic-coding')).state.health).toBe('unhealthy');
  });
  it('archives only the owned access tenant, verifies its state and retains ownership on failed cleanup', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    f.faults.archive = true;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual([expect.stringMatching(/archive unavailable/)]);
    expect(f.store.remove).not.toHaveBeenCalled();
    f.faults.archive = false;
    const reset = await f.lifecycle.reset('basic-coding');
    expect(reset.failures).toEqual([]);
    expect(reset.removed).toContain('archived owned access tenant (record retained)');
    expect(f.accessTenant).toMatchObject({ isArchived: true, isActive: false });
    expect(f.store.remove).toHaveBeenCalledOnce();
  });
  it('recovers a lost tenant create receipt by exact marker/owner rather than creating a second tenant', async () => {
    const f = fixture(); f.faults.lostTenantReceipt = true;
    await expect(f.lifecycle.prepare(f.input)).rejects.toThrow('lost tenant receipt');
    expect(f.manifest.resources.accessTenantId).toBeNull();
    f.faults.lostTenantReceipt = false;
    await f.lifecycle.prepare(f.input);
    expect(f.manifest.resources.accessTenantId).toBe(f.accessTenant.id);
    expect(f.calls.filter(call => call.method === 'POST' && call.path === '/v1/tenants')).toHaveLength(1);
  });
  it('recovers a lost membership receipt without creating a duplicate or changing roles', async () => {
    const f = fixture(); f.faults.lostMembershipReceipt = true;
    await expect(f.lifecycle.prepare(f.input)).rejects.toThrow('lost membership receipt');
    expect(f.manifest.resources.accessMembershipId).toBeNull();
    f.faults.lostMembershipReceipt = false;
    await f.lifecycle.prepare(f.input);
    expect(f.manifest.resources.accessMembershipId).not.toBeNull();
    expect(f.calls.filter(call => call.method === 'POST' && call.path.endsWith('/memberships'))).toHaveLength(1);
  });
  it('refuses reset without the recorded active owner before any destructive command', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input); f.faults.missingOwner = true; f.calls.length = 0;
    const reset = await f.lifecycle.reset('basic-coding');
    expect(reset.failures).toEqual([expect.stringMatching(/does not own/)]);
    expect(f.calls.every(call => call.method === 'GET')).toBe(true);
    expect(f.store.remove).not.toHaveBeenCalled();
  });
  it('refuses a foreign or default access tenant before destructive course or tenant commands', async () => {
    for (const change of ['name', 'slug', 'adminEmail', 'isDefault'] as const) {
      const f = fixture(); await f.lifecycle.prepare(f.input);
      if (change === 'isDefault') f.accessTenant.isDefault = true;
      else f.accessTenant[change] = 'not owned';
      f.calls.length = 0;
      const result = await f.lifecycle.reset('basic-coding');
      expect(result.failures).toHaveLength(1);
      expect(f.calls.every(call => call.method === 'GET')).toBe(true);
      expect(f.store.remove).not.toHaveBeenCalled();
    }
  });
  it('publishes one course with individually selected exercises and enrolls without learner answers', async () => {
    const f = fixture();
    const result = await f.lifecycle.prepare(f.input);
    expect(result.state.confirmedCheckpoint).toBe('learner-ready');
    expect(result.state.targets.map((target) => target.key)).toEqual(['function', 'standard-io']);
    expect(result.state.personas).toHaveLength(7);
    expect(f.contents).toHaveLength(2);
    expect(f.calls.filter((call) => call.method === 'POST' && call.path === '/v1/courses')).toHaveLength(1);
    expect(f.calls.filter((call) => call.path === '/api/learning/enrollments').map((call) => call.key))
      .toEqual(['learnerA', 'learnerB', 'learnerC', 'learnerD']);
    expect(result.state.checks.filter((check) => check.name.endsWith(': active enrollment')).map((check) => check.name))
      .toEqual(['learnerA', 'learnerB', 'learnerC', 'learnerD'].map((key) => `${key}: active enrollment`));
    expect(f.manifest.personas.outsider.enrollmentId).toBeNull();
    expect(f.calls.some((call) => call.path.includes('runtime-submissions'))).toBe(false);
    expect(f.calls.filter((call) => call.path.endsWith('/submit')).every((call) => call.key === 'instructor' && call.path.includes('/test-runs/'))).toBe(true);
    expect(JSON.stringify(result.state)).not.toMatch(/teacher-notes|ValidationSolutions|accessToken|Positive sum/);
    const before = f.calls.filter((call) => call.method !== 'GET').length;
    await f.lifecycle.prepare(f.input);
    expect(f.calls.filter((call) => call.method !== 'GET')).toHaveLength(before);
  });
  it('creates an authoring-only checkpoint without publishing, enrolling or executing', async () => {
    const f = fixture();
    const result = await f.lifecycle.prepare({ ...f.input, checkpoint: 'authoring-ready', targetKeys: ['function'] });
    expect(result.state.confirmedCheckpoint).toBe('authoring-ready');
    expect(f.calls.some((call) => /publish|test-runs|enrollments|users\//.test(call.path))).toBe(false);
    expect(f.manifest.resources.staffReviewGrant).toBe(false);
    expect(f.setStaffReview).not.toHaveBeenCalled();
  });
  it('does not trust a declared checkpoint or bypass failed worker preparation', async () => {
    const f = fixture(); f.faults.worker = true;
    await expect(f.lifecycle.prepare(f.input)).rejects.toThrow(/worker/);
    expect(f.manifest.checkpoint).toBe('authoring-ready');
    expect(f.manifest.diagnostic).toMatch(/worker/);
    expect(f.calls.some((call) => call.path === '/api/learning/enrollments')).toBe(false);
    f.faults.worker = false;
    await expect(f.lifecycle.prepare(f.input)).resolves.toMatchObject({ state: { confirmedCheckpoint: 'learner-ready' } });
    expect(f.calls.filter((call) => call.method === 'POST' && call.path === '/v1/courses')).toHaveLength(1);
  });
  it('rejects unsafe requests and changed selection/environment before remote writes', async () => {
    const f = fixture();
    for (const change of [{ checkpoint: 'review-ready' }, { targetKeys: ['quiz'] }, { apiBaseUrl: 'https://example.com' }, { scenarioKey: '../quiz' }]) {
      await expect(f.lifecycle.prepare({ ...f.input, ...change })).rejects.toThrow();
    }
    expect(f.calls).toHaveLength(0);
    await f.lifecycle.prepare(f.input);
    const count = f.calls.length;
    await expect(f.lifecycle.prepare({ ...f.input, targetKeys: ['function'] })).rejects.toThrow(/selection/i);
    await expect(f.lifecycle.prepare({ ...f.input, apiBaseUrl: 'http://localhost:9090' })).rejects.toThrow(/environment/i);
    expect(f.calls).toHaveLength(count);
  });
  it('refuses reset of an unowned course and keeps the manifest on cleanup failure', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    const title = f.course.title; f.course.title = 'unrelated course';
    await expect(f.lifecycle.reset('basic-coding')).rejects.toThrow(/ownership/i);
    expect(f.store.remove).not.toHaveBeenCalled();
    f.course.title = title; f.faults.cleanup = true;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual([expect.stringMatching(/delete unavailable/)]);
    expect(f.store.remove).not.toHaveBeenCalled();
    f.faults.cleanup = false;
    expect((await f.lifecycle.reset('basic-coding')).failures).toEqual([]);
    expect(f.store.remove).toHaveBeenCalledOnce();
  });
  it('verifies by reading only; no new signup or academic submission', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    f.calls.length = 0; f.connect.mockClear();
    const result = await f.lifecycle.verify('basic-coding');
    expect(result.state.health).toBe('ready');
    expect(f.calls.every((call) => call.method === 'GET')).toBe(true);
    expect(f.connect.mock.calls.every((call) => call[2] === false)).toBe(true);
  });
  it('does not overwrite an existing manifest with fresh before successful owned cleanup', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    const original = f.manifest.runId;
    f.course.title = 'not ours';
    await expect(f.lifecycle.prepare({ ...f.input, fresh: true })).rejects.toThrow(/ownership/i);
    expect(f.manifest.runId).toBe(original);
    expect(() => createCodeManifest(['function'], 'http://localhost/remote', 'http://localhost')).toThrow();
  });
  it('recovers the course ownership after a lost create receipt before reset', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    await f.store.write({ ...f.manifest, resources: { ...f.manifest.resources, courseId: null, courseSlug: null } });
    await f.lifecycle.reset('basic-coding');
    expect(f.course).toBeNull();
    expect(f.store.remove).toHaveBeenCalledOnce();
  });
  it('refuses foreign content before any destructive operation', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    f.contents.push({ id: randomUUID(), slug: 'not-recorded', title: 'Not a scenario resource' });
    f.calls.length = 0;
    const result = await f.lifecycle.reset('basic-coding');
    expect(result.failures).toEqual([expect.stringMatching(/outside the ownership manifest/)]);
    expect(f.calls.some((call) => call.method !== 'GET')).toBe(false);
    expect(f.store.remove).not.toHaveBeenCalled();
  });
  it('does not unpublish an assessment pointer which belongs to another content', async () => {
    const f = fixture(); await f.lifecycle.prepare(f.input);
    const value = structuredClone(f.manifest);
    value.resources.targets[0]!.assessmentId = randomUUID();
    await f.store.write(value); f.calls.length = 0;
    const result = await f.lifecycle.reset('basic-coding');
    expect(result.failures).toEqual([expect.stringMatching(/assessment ownership/i)]);
    expect(f.calls.some((call) => call.method !== 'GET')).toBe(false);
  });
});
