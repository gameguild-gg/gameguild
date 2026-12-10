export type CodeTarget = 'function' | 'standard-io';
export type CodeCheckpoint = 'empty' | 'authoring-ready' | 'learner-ready';
export const CODE_SCENARIO_KEY = 'basic-coding';
export const CODE_TARGETS: readonly CodeTarget[] = ['function', 'standard-io'];
export const CODE_CHECKPOINTS: readonly CodeCheckpoint[] = ['empty', 'authoring-ready', 'learner-ready'];

export interface CodePersona {
  email: string;
  username: string;
  password: string;
  userId: string | null;
  enrollmentId: string | null;
}
export interface CodeTargetResources {
  key: CodeTarget;
  contentId: string | null;
  contentSlug: string | null;
  assessmentId: string | null;
  revisionId: string | null;
  testRunId: string | null;
  workerVerified: boolean;
}
export interface CodeManifest {
  schemaVersion: 1;
  scenarioKey: typeof CODE_SCENARIO_KEY;
  runId: string;
  marker: string;
  createdAt: string;
  updatedAt: string;
  environment: { apiBaseUrl: string; webBaseUrl: string; tenantId: string | null };
  checkpoint: CodeCheckpoint;
  personas: { instructor: CodePersona; learnerA: CodePersona; learnerB: CodePersona; learnerC: CodePersona; learnerD: CodePersona; outsider: CodePersona; staffReviewer: CodePersona };
  resources: { courseId: string | null; courseSlug: string | null; assessmentGroupId: string | null; accessTenantId: string | null; accessMembershipId: string | null; staffReviewGrant: boolean; targets: CodeTargetResources[] };
  diagnostic: string | null;
}
export type CodePersonaKey = keyof CodeManifest['personas'];
export const CODE_LEARNERS = ['learnerA', 'learnerB', 'learnerC', 'learnerD'] as const;
export const CODE_PERSONAS: readonly CodePersonaKey[] = ['instructor', ...CODE_LEARNERS, 'outsider', 'staffReviewer'];
export const CODE_PERSONA_LABELS: Readonly<Record<CodePersonaKey, string>> = {
  instructor: 'Instructor', learnerA: 'Learner A', learnerB: 'Learner B',
  learnerC: 'Learner C', learnerD: 'Learner D', outsider: 'Outsider', staffReviewer: 'Staff reviewer',
};

export interface CodeStaffReviewScope {
  courseId: string;
  tenantId: string;
  userId: string;
  permission: string;
}

export interface CodeStaffReviewSelection {
  readonly scenarioKey: typeof CODE_SCENARIO_KEY;
  readonly enabled: boolean;
}

export function codeStaffReviewSelection(value: unknown): CodeStaffReviewSelection {
  const input = strict(value, ['scenarioKey', 'enabled']);
  if (input.scenarioKey !== CODE_SCENARIO_KEY || typeof input.enabled !== 'boolean') {
    throw new TypeError('Staff access requires the known Code scenario and an explicit boolean.');
  }
  return { scenarioKey: input.scenarioKey, enabled: input.enabled };
}

export function selectCodeTargets(values: readonly string[]): CodeTarget[] {
  if (!values.length || new Set(values).size !== values.length || values.some((key) => !CODE_TARGETS.some((candidate) => candidate === key))) {
    throw new TypeError('Select unique known Code targets.');
  }
  return CODE_TARGETS.filter((key) => values.includes(key));
}

export function requireCodeScenario(key: string): void {
  if (key !== CODE_SCENARIO_KEY) throw new TypeError('Unknown Code grading scenario.');
}
export function codeCheckpoint(value: unknown): CodeCheckpoint {
  if (value !== 'empty' && value !== 'authoring-ready' && value !== 'learner-ready') throw new TypeError('Unsupported Code checkpoint.');
  return value;
}
export function localOrigin(value: string): string {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) ||
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) throw new TypeError('Code scenarios require a credential-free loopback origin.');
  return url.origin;
}
export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Expected a Code API object.');
  return value as Record<string, unknown>;
}
export function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('Expected nonempty Code identity text.');
  return value;
}
export function list(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) throw new TypeError('Expected a Code API list.');
  return value.map(object);
}
function strict(value: unknown, keys: readonly string[]): Record<string, unknown> {
  const result = object(value);
  if (Object.keys(result).length !== keys.length || keys.some((key) => !Object.hasOwn(result, key))) throw new TypeError('Invalid Code manifest fields.');
  return result;
}
function nullableText(value: unknown): string | null { return value === null ? null : text(value); }
function uuid(value: unknown): string {
  const result = text(value);
  if (!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(result)) throw new TypeError('Invalid Code resource ID.');
  return result;
}
function nullableId(value: unknown): string | null { return value === null ? null : uuid(value); }
export function codeStaffReviewScope(manifest: CodeManifest): CodeStaffReviewScope {
  const courseId = uuid(manifest.resources.courseId);
  const tenantId = uuid(manifest.environment.tenantId);
  const userId = uuid(manifest.personas.staffReviewer.userId);
  const ownerId = uuid(manifest.personas.instructor.userId);
  if ([courseId, tenantId, userId, ownerId].some(value => value === '00000000-0000-0000-0000-000000000000') ||
      !manifest.resources.staffReviewGrant || userId.toLowerCase() === ownerId.toLowerCase() ||
      manifest.personas.staffReviewer.enrollmentId !== null) {
    throw new TypeError('The staff grant requires its distinct recorded unenrolled Member and owned intent.');
  }
  return { courseId, tenantId, userId, permission: `Program.${courseId}.Review` };
}
function timestamp(value: unknown): string {
  const result = text(value);
  if (new Date(result).toISOString() !== result) throw new TypeError('Invalid Code manifest timestamp.');
  return result;
}
function persona(value: unknown): CodePersona {
  const record = strict(value, ['email', 'username', 'password', 'userId', 'enrollmentId']);
  const email = text(record.email);
  const password = text(record.password);
  if (!/^[^@\s]+@cgs\.test$/.test(email) || password.length < 8) throw new TypeError('Invalid isolated Code credentials.');
  return { email, username: text(record.username), password, userId: nullableId(record.userId), enrollmentId: nullableId(record.enrollmentId) };
}
export function parseCodeManifest(value: unknown): CodeManifest {
  const record = strict(value, ['schemaVersion', 'scenarioKey', 'runId', 'marker', 'createdAt', 'updatedAt', 'environment', 'checkpoint', 'personas', 'resources', 'diagnostic']);
  if (record.schemaVersion !== 1 || record.scenarioKey !== CODE_SCENARIO_KEY) throw new TypeError('Unsupported Code manifest. No fixture migration is provided.');
  const runId = uuid(record.runId);
  const marker = `cgs-${runId.replaceAll('-', '').slice(0, 12)}`;
  if (record.marker !== marker) throw new TypeError('Code ownership marker does not match its run.');
  const environment = strict(record.environment, ['apiBaseUrl', 'webBaseUrl', 'tenantId']);
  const people = strict(record.personas, CODE_PERSONAS);
  const resources = strict(record.resources, ['courseId', 'courseSlug', 'assessmentGroupId', 'accessTenantId', 'accessMembershipId', 'staffReviewGrant', 'targets']);
  if (typeof resources.staffReviewGrant !== 'boolean') throw new TypeError('Invalid staff grant intent.');
  const accessTenantId = nullableId(resources.accessTenantId);
  const accessMembershipId = nullableId(resources.accessMembershipId);
  if ((accessTenantId !== null && accessTenantId === environment.tenantId) || (accessMembershipId !== null && accessTenantId === null)) {
    throw new TypeError('The access fixture requires a separate recorded tenant.');
  }
  if (!Array.isArray(resources.targets)) throw new TypeError('Code targets must be an array.');
  const targets = resources.targets.map((raw): CodeTargetResources => {
    const target = strict(raw, ['key', 'contentId', 'contentSlug', 'assessmentId', 'revisionId', 'testRunId', 'workerVerified']);
    const key = selectCodeTargets([text(target.key)])[0];
    if (typeof target.workerVerified !== 'boolean') throw new TypeError('Invalid worker verification state.');
    return { key, contentId: nullableId(target.contentId), contentSlug: nullableText(target.contentSlug), assessmentId: nullableId(target.assessmentId), revisionId: nullableId(target.revisionId), testRunId: nullableId(target.testRunId), workerVerified: target.workerVerified };
  });
  selectCodeTargets(targets.map((target) => target.key));
  const personas = { instructor: persona(people.instructor), learnerA: persona(people.learnerA), learnerB: persona(people.learnerB),
    learnerC: persona(people.learnerC), learnerD: persona(people.learnerD), outsider: persona(people.outsider), staffReviewer: persona(people.staffReviewer) };
  if (personas.staffReviewer.enrollmentId !== null) throw new TypeError('The staff reviewer must remain unenrolled.');
  if (accessTenantId !== null && (!environment.tenantId || !personas.instructor.userId) ||
      accessMembershipId !== null && !personas.learnerA.userId) {
    throw new TypeError('The access fixture requires its recorded owner and Member identities.');
  }
  const users = Object.values(personas).flatMap((person) => person.userId ? [person.userId] : []);
  if (new Set(users).size !== users.length) throw new TypeError('Code personas must be independent.');
  const manifest: CodeManifest = {
    schemaVersion: 1, scenarioKey: CODE_SCENARIO_KEY, runId, marker,
    createdAt: timestamp(record.createdAt), updatedAt: timestamp(record.updatedAt),
    environment: { apiBaseUrl: localOrigin(text(environment.apiBaseUrl)), webBaseUrl: localOrigin(text(environment.webBaseUrl)), tenantId: nullableId(environment.tenantId) },
    checkpoint: codeCheckpoint(record.checkpoint), personas,
    resources: { courseId: nullableId(resources.courseId), courseSlug: nullableText(resources.courseSlug), assessmentGroupId: nullableId(resources.assessmentGroupId), accessTenantId, accessMembershipId, staffReviewGrant: resources.staffReviewGrant, targets }, diagnostic: nullableText(record.diagnostic),
  };
  if (manifest.resources.staffReviewGrant) codeStaffReviewScope(manifest);
  return manifest;
}
