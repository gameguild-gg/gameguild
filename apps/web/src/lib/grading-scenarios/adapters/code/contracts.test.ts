// @vitest-environment node
import { describe, expect, expectTypeOf, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { createCodeManifest } from './storage.server';
import { CODE_CHECKPOINTS, codeCheckpoint, parseCodeManifest, localOrigin, requireCodeScenario, selectCodeTargets, type CodeManifest } from './contracts';

describe('Code lab contracts', () => {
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
