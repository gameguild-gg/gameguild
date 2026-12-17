import { CODING_TENANT_AUTHORING_OPERATIONS } from './coding-navigation-contracts.mts';

export const CODING_COURSE_ACCESS_ACTORS = ['outsider', 'independent-learner', 'inactive-learner'] as const;
export const CODING_ACCESS_PHASES = ['before-release', 'after-release'] as const;
export const CODING_SAME_TENANT_ACCESS_CASE_IDS = ['CG-ACCESS-OUTSIDER-001', 'CG-ACCESS-UNENROLLED-001', 'CG-ACCESS-REVIEWER-001'] as const;

export interface CodingAuthoringAccessEvidence {
  readonly family: 'function' | 'standard-io';
  readonly actor: (typeof CODING_COURSE_ACCESS_ACTORS)[number];
  readonly phase: (typeof CODING_ACCESS_PHASES)[number];
  readonly role: 'Member';
  readonly sameActorAndTenant: boolean;
  readonly independentOfOwner: boolean;
  readonly membershipStatus: number;
  readonly capabilityStatus: number;
  readonly learningAllowed: boolean;
  readonly noStaffGrants: boolean;
  readonly resultPhaseVerified: boolean;
  readonly authoring: readonly {
    readonly operation: (typeof CODING_TENANT_AUTHORING_OPERATIONS)[number];
    readonly status: number;
    readonly redactedDenial: boolean;
    readonly authoringUnchanged: boolean;
    readonly academicSnapshotsUnchanged: boolean;
  }[];
}

export function assertCodingAuthoringAccess(evidence: readonly CodingAuthoringAccessEvidence[]): void {
  if (!Array.isArray(evidence) || evidence.length !== 12) throw new TypeError('Authoring access requires all twelve actor/family/phase contexts.');
  // Array.isArray narrows a readonly array to any[]; the guard keeps its runtime check and the rows keep their type.
  const rows: readonly CodingAuthoringAccessEvidence[] = evidence;
  for (const family of ['function', 'standard-io'] as const) for (const actor of CODING_COURSE_ACCESS_ACTORS) {
    for (const phase of CODING_ACCESS_PHASES) {
      const matches = rows.filter(row => row.family === family && row.actor === actor && row.phase === phase);
      const row = matches[0];
      if (matches.length !== 1 || !row || row.role !== 'Member' || row.sameActorAndTenant !== true || row.independentOfOwner !== true ||
          row.membershipStatus !== 200 || row.capabilityStatus !== 200 || row.learningAllowed !== (actor === 'independent-learner') ||
          row.noStaffGrants !== true || row.resultPhaseVerified !== true || !Array.isArray(row.authoring) || row.authoring.length !== 3) {
        throw new TypeError('Authoring access requires an ordinary verified Member, exact learning capability and real result phase.');
      }
      const authoring: CodingAuthoringAccessEvidence['authoring'] = row.authoring;
      for (const operation of CODING_TENANT_AUTHORING_OPERATIONS) {
        const probes = authoring.filter(probe => probe.operation === operation);
        const probe = probes[0];
        if (probes.length !== 1 || !probe || probe.status !== 403 || probe.redactedDenial !== true ||
            probe.authoringUnchanged !== true || probe.academicSnapshotsUnchanged !== true) {
          throw new TypeError('Authoring access requires each actual HTTP-403 denial, redaction and unchanged authorized state.');
        }
      }
    }
  }
}
