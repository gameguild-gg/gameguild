// @vitest-environment node
import { describe, expect, expectTypeOf, it } from 'vitest';
import { CODE_CHECKPOINTS, codeCheckpoint, parseCodeManifest, localOrigin, requireCodeScenario, selectCodeTargets, type CodeManifest } from './contracts';

describe('Code lab contracts', () => {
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
