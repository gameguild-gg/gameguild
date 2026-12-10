// @vitest-environment node
import { describe, expect, expectTypeOf, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { createCodeManifest } from './storage.server';
import { CODE_CHECKPOINTS, codeCheckpoint, codeStaffReviewSelection, parseCodeManifest, localOrigin, requireCodeScenario, selectCodeTargets, type CodeManifest } from './contracts';

describe('Code lab contracts', () => {
  it('requires the current nullable group ownership field without migrating old fixtures', () => {
    const manifest = createCodeManifest(['function'], 'http://localhost:8080', 'http://localhost:3000');
    expect(manifest.resources.assessmentGroupId).toBeNull();
    expectTypeOf<CodeManifest['resources']['assessmentGroupId']>().toEqualTypeOf<string | null>();
    const id = randomUUID();
    expect(parseCodeManifest({ ...manifest, resources: { ...manifest.resources, assessmentGroupId: id } }).resources.assessmentGroupId).toBe(id);
    for (const value of [undefined, '', 'not-a-uuid', 1, {}, []]) {
      expect(() => parseCodeManifest({ ...manifest, resources: { ...manifest.resources, assessmentGroupId: value } })).toThrow();
    }
    const previous = structuredClone(manifest);
    Reflect.deleteProperty(previous.resources, 'assessmentGroupId');
    expect(() => parseCodeManifest(previous)).toThrow(/manifest fields/);
  });
  it('accepts only a known scenario and strict access boolean, never caller-owned authorization coordinates', () => {
    for (const enabled of [false, true]) expect(codeStaffReviewSelection({ scenarioKey: 'basic-coding', enabled }))
      .toEqual({ scenarioKey: 'basic-coding', enabled });
    for (const value of [null, [], {}, { scenarioKey: 'basic-coding' }, { scenarioKey: 'quiz', enabled: false },
      ...[undefined, null, 'false', 0, 1].map(enabled => ({ scenarioKey: 'basic-coding', enabled })),
      ...['actorId', 'tenantId', 'userId', 'courseId', 'token', 'webBaseUrl', 'permissions'].map(key => ({ scenarioKey: 'basic-coding', enabled: false, [key]: 'untrusted' })),
    ]) expect(() => codeStaffReviewSelection(value)).toThrow();
  });
  it('requires a distinct unenrolled staff persona and a fully scoped owned grant intent', () => {
    const manifest = createCodeManifest(['function'], 'http://localhost:8080', 'http://localhost:3000');
    expect(manifest.resources.staffReviewGrant).toBe(false);
    expect(manifest.personas.staffReviewer.enrollmentId).toBeNull();
    const owned = { ...manifest, environment: { ...manifest.environment, tenantId: randomUUID() },
      personas: { ...manifest.personas, instructor: { ...manifest.personas.instructor, userId: randomUUID() },
        staffReviewer: { ...manifest.personas.staffReviewer, userId: randomUUID() } },
      resources: { ...manifest.resources, courseId: randomUUID(), staffReviewGrant: true } };
    expect(parseCodeManifest(owned)).toEqual(owned);
    for (const key of ['courseId', 'staffReviewGrant'] as const) {
      const missing = structuredClone(owned); Reflect.deleteProperty(missing.resources, key);
      expect(() => parseCodeManifest(missing)).toThrow();
    }
    for (const changed of [
      { ...owned, environment: { ...owned.environment, tenantId: null } },
      { ...owned, environment: { ...owned.environment, tenantId: '00000000-0000-0000-0000-000000000000' } },
      { ...owned, resources: { ...owned.resources, courseId: null } },
      { ...owned, resources: { ...owned.resources, courseId: '00000000-0000-0000-0000-000000000000' } },
      { ...owned, resources: { ...owned.resources, staffReviewGrant: 'true' } },
      { ...owned, personas: { ...owned.personas, instructor: { ...owned.personas.instructor, userId: null } } },
      { ...owned, personas: { ...owned.personas, staffReviewer: { ...owned.personas.staffReviewer, userId: null } } },
      { ...owned, personas: { ...owned.personas, staffReviewer: { ...owned.personas.staffReviewer, userId: '00000000-0000-0000-0000-000000000000' } } },
      { ...owned, personas: { ...owned.personas, staffReviewer: { ...owned.personas.staffReviewer, enrollmentId: randomUUID() } } },
      { ...owned, personas: { ...owned.personas, staffReviewer: { ...owned.personas.staffReviewer, userId: owned.personas.instructor.userId } } },
    ]) expect(() => parseCodeManifest(changed)).toThrow();
  });
  it('records only a separate access tenant and its known membership, without fixture migration', () => {
    const manifest = createCodeManifest(['function'], 'http://localhost:8080', 'http://localhost:3000');
    const tenantId = randomUUID();
    const accessTenantId = randomUUID();
    const value = { ...manifest, environment: { ...manifest.environment, tenantId },
      personas: { ...manifest.personas, instructor: { ...manifest.personas.instructor, userId: randomUUID() }, learnerA: { ...manifest.personas.learnerA, userId: randomUUID() } },
      resources: { ...manifest.resources, accessTenantId, accessMembershipId: randomUUID() } };
    expect(parseCodeManifest(value)).toEqual(value);
    expect(() => parseCodeManifest({ ...value, resources: { ...value.resources, accessTenantId: tenantId } })).toThrow(/separate recorded tenant/);
    expect(() => parseCodeManifest({ ...value, resources: { ...value.resources, accessTenantId: null } })).toThrow(/separate recorded tenant/);
    const missing = structuredClone(value);
    Reflect.deleteProperty(missing.resources, 'accessTenantId');
    expect(() => parseCodeManifest(missing)).toThrow(/manifest fields/);
    expect(() => parseCodeManifest({ ...value, resources: { ...value.resources, accessToken: 'forbidden' } })).toThrow();
    for (const key of ['instructor', 'learnerA'] as const) expect(() => parseCodeManifest({ ...value, personas: { ...value.personas, [key]: { ...value.personas[key], userId: null } } })).toThrow(/recorded owner and Member/);
  });
  it('selects each exercise independently or both in stable order', () => {
    expect(selectCodeTargets(['standard-io', 'function'])).toEqual(['function', 'standard-io']);
    expect(selectCodeTargets(['function'])).toEqual(['function']);
    expect(selectCodeTargets(['standard-io'])).toEqual(['standard-io']);
    for (const values of [[], ['function', 'function'], ['quiz'], ['../function']]) expect(() => selectCodeTargets(values)).toThrow();
    expect(() => requireCodeScenario('review-matrix')).toThrow();
  });
  it('does not advertise checkpoints which would automatically answer for learners', () => {
    expect(CODE_CHECKPOINTS).toEqual(['empty', 'authoring-ready', 'learner-ready']);
    expect(() => codeCheckpoint('review-ready')).toThrow();
    expectTypeOf<CodeManifest['checkpoint']>().toEqualTypeOf<'empty' | 'authoring-ready' | 'learner-ready'>();
  });
  it('refuses remote, credential-bearing and non-origin URLs', () => {
    for (const origin of ['http://localhost:8080', 'http://127.0.0.1:3000', 'http://[::1]:3000']) expect(localOrigin(origin)).toBe(origin);
    for (const origin of ['https://example.com', 'http://localhost.example.com', 'http://user:pass@localhost', 'file:///tmp', 'http://localhost/api', 'http://localhost?secret=x']) {
      expect(() => localOrigin(origin)).toThrow();
    }
  });
  it('rejects incomplete and unexpected manifest fields rather than migrating fixtures', () => {
    expect(() => parseCodeManifest({ schemaVersion: 1 })).toThrow();
    expect(() => parseCodeManifest({ schemaVersion: 2, token: 'not-persistable' })).toThrow();
  });
});
