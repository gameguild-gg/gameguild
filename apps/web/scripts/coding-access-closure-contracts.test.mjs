// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assertCodingAuthoringAccess, CODING_ACCESS_PHASES, CODING_COURSE_ACCESS_ACTORS } from './coding-access-closure-contracts.mts';

const complete = /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_COURSE_ACCESS_ACTORS.flatMap(actor =>
  CODING_ACCESS_PHASES.map(phase => ({ family, actor, phase, role: /** @type {const} */ ('Member'),
    sameActorAndTenant: true, independentOfOwner: true, membershipStatus: 200, capabilityStatus: 200,
    learningAllowed: actor === 'independent-learner', noStaffGrants: true, resultPhaseVerified: true,
    authoring: /** @type {const} */ (['read-draft', 'edit-draft', 'publish']).map(operation => ({ operation, status: 403,
      redactedDenial: true, authoringUnchanged: true, academicSnapshotsUnchanged: true })),
  }))));

test('same-tenant authoring requires every independent coordinate and positive control', () => {
  assert.doesNotThrow(() => assertCodingAuthoringAccess(complete));
  for (const [index, row] of complete.entries()) {
    assert.throws(() => assertCodingAuthoringAccess(complete.filter((_, key) => key !== index)), /authoring access/i);
    assert.throws(() => assertCodingAuthoringAccess([...complete, row]), /authoring access/i);
    for (const key of Object.keys(row)) {
      const missing = structuredClone(complete); Reflect.deleteProperty(missing[index], key);
      assert.throws(() => assertCodingAuthoringAccess(missing), /authoring access/i);
      for (const invalid of [null, '', NaN, false, true, 0, 401, 'Owner']) {
        if (Reflect.get(row, key) === invalid) continue;
        const changed = structuredClone(complete); Reflect.set(changed[index], key, invalid);
        assert.throws(() => assertCodingAuthoringAccess(changed), /authoring access/i);
      }
    }
    const duplicate = structuredClone(complete);
    duplicate[index] = { ...complete[(index + 1) % complete.length] };
    assert.throws(() => assertCodingAuthoringAccess(duplicate), /authoring access/i);
  }
});

test('same-tenant authoring cannot pass partial, duplicate or false protected mutations', () => {
  for (const [index, row] of complete.entries()) for (const [probeIndex, probe] of row.authoring.entries()) {
    for (const key of Object.keys(probe)) for (const invalid of [null, false, 200, 400, 401, 404, 409, 500, 'unknown']) {
      const changed = structuredClone(complete); Reflect.set(changed[index].authoring[probeIndex], key, invalid);
      assert.throws(() => assertCodingAuthoringAccess(changed), /authoring access/i);
    }
    const missing = structuredClone(complete); missing[index].authoring.splice(probeIndex, 1);
    assert.throws(() => assertCodingAuthoringAccess(missing), /authoring access/i);
    const duplicate = structuredClone(complete); duplicate[index].authoring[probeIndex] = { ...row.authoring[(probeIndex + 1) % 3] };
    assert.throws(() => assertCodingAuthoringAccess(duplicate), /authoring access/i);
  }
});
