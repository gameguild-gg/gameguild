# Invalid submissions at the authenticated application boundary

Date: 2026-12-05. Slice: 03-B1 / E2E-03/04, D-04-17.
Source: `81ec7031651c869722e4f3398f0c5d88483b8ab9` plus the captured
test-harness worktree. This extends the preceding
[compile/runtime application qualification](./technical-application-evidence.md).

Status: the 15-case official application gate, eight-case practice regression
and source audits pass locally. Strict full-web types also pass. No canonical
promotion or full 03-B1 closure is claimed.

Historical scope: this records the 15-case source oracle. The later
[worker extension](./worker-application-evidence.md) requires a new 17-case
proof. Neither the raw reports nor their original hashes/accepted scope are
rewritten to imply that they observed those additional cases.

## Atomic scope and contract

The two existing catalog IDs are `CG-FUNCTION-SUBMISSION-001` and
`CG-STANDARD-IO-SUBMISSION-001`. The original nine cases/four correct-wrong
flows and four complete compile/runtime flows remain mandatory. The complete
current source oracle requires 15 cases, including twelve rejection variants
for each family:

- missing `files` and non-object `files`;
- unknown envelope schema, foreign content type and foreign payload schema;
- private-file replacement and disallowed student-created files;
- aliased workspace paths, non-text encoding and traversal paths;
- injected exercise-family selection and missing file content.

An empty editable delta (`files: {}`) is valid, preserves the starter, and is
explicitly excluded from these negative fixtures. No product validation rule
is invented or relaxed by the harness.

Each invalid response goes to the actual official submit HTTP endpoint as the
same enrolled non-admin learner who subsequently completes the valid flow.
The fixture and protected web prepare/reset lifecycle are unchanged. Every
rejection must be HTTP 400 with a redacted ProblemDetails response. Both
authorized learner and instructor runtime reads must remain exactly equal to
their pre-request snapshots: the same submission/revision/delivery, no
submitted response, no completion, no grade or round, and one existing attempt.
The rejected commands reuse one key with different invalid bodies; an earlier
rejection must not reserve that key and poison the following request.

The browser must retain the edited source, enabled submit control and absence
of a received-submission acknowledgement. This proves usable unchanged UI
after direct invalid HTTP requests; it does not claim that ordinary controls
can construct these malformed payloads or that their server responses were
rendered as UI validation errors. The same submission then completes the
original lost-acknowledgement retry, frozen review, withholding, release and
fresh-session feedback checks. No new scenario CLI, auth bypass, SDK/IDE,
product source, schema, dependency or bundler change is involved.

## Contract-first gates

An independent RED assertion first proved that the preceding oracle accepted
missing submission-rejection observations: the named test
`official oracle cannot certify submission rejection without application observations`
failed with `Missing expected exception`, exit 1. The initial restricted
subprocess launch did not establish RED; the actual assertion came from the
unrestricted local contract run.

The extended selection passes 32 tests, zero failures/skips, exit 0, including
the existing legacy-map controls: `/tmp/coding-submission-contracts.log`.
Independent counterfactuals remove/duplicate every family and variant, break
each HTTP/state/privacy/recovery observation, and ensure the candidate mapper
cannot promote any source row from incomplete evidence. Candidate output
discards raw problem bodies, responses, credentials and arbitrary metadata.

Strict learner-proof/validation-proof types and exact changed-script ESLint
pass without inline configuration, warnings or suppression-baseline relief.
The closing ESLint run is `/tmp/coding-submission-lint.log`, exit 0;
`--no-inline-config --max-warnings=0` and the existing empty suppression file
apply to all seven changed source/test paths, not a relaxed baseline.
The standard array guard initially introduced unsafe type narrowing; a
`readonly unknown[]` guard fixes the root cause without loose types or rule
changes. No dependency/bootstrap failure is counted as product evidence.

## Official application gate

The existing `coding-cycle-core-browser-e2e.mjs` uses the E2E-owned lean
`dev:fast` supervisor, frozen assets and actual trusted worker. The API builds
with zero warnings/errors using one MSBuild worker and four .NET processors.
No other heavy gate runs alongside it. The raw
`/tmp/coding-submission-host.log` was created mode 0600 before startup and
must not be uploaded unredacted.

The complete official gate exits 0. Source report:
`apps/web/test-results/coding-surface-refoundation/host-official-ufB165/report.json`.
All 15 cases pass: nine original IDs, four compile/runtime flows and the two
named submission cases. Both families reject all twelve variants with HTTP
400, preserve both persisted persona snapshots and retain a usable edited
draft. The subsequent valid flows complete capture/retry, review, withholding,
release and refreshed fresh-session learner feedback. The report records
zero browser errors, private leaks, surviving client runtime workers or
cleanup errors. This is not a claim of global server-log safety.

The same-agent Auditor independently reapplies the complete source oracle,
matches all 19 recorded source/built hashes and verifies the on-disk
`candidate-v8P3ua` exactly equals the sanitized mapper output. It checks all
26 captures exist, the six remaining TIMEOUT/CANCEL/WORKER cases stay
unobserved, the owned lab manifest is removed, and raw log/candidate JSON
permissions are 0600. Read-only audit: `/tmp/audit-coding-submission-host.mjs`
and `/tmp/coding-submission-host-audit.json`. Raw report SHA-256:
`1308f05809188fe878bf866831f90d37756116719c6e083d9f574992253e48ba`.

The inspected `function-submission-rejected.png` shows the correct edited
source, enabled submit control and local-only preview after the twelve HTTP
rejections; it does not imply a released academic score. It also reveals
excessive fractional duration precision, now tracked as nonblocking
`CS-SURFACE-DURATION-PRECISION` for part 06. No timing semantics or runtime
budget change is inferred from that screenshot.
The Auditor also inspects `standard-io-submission-rejected.png` and
`standard-io-correct-released.png`: the same retained valid source proceeds
from local-only results/enabled submit to released score 100/100, instructor
feedback and disabled resubmission in a fresh learner session. This is not
human UX/academic sign-off.

The raw official log contains four `Request Error:` entries from the unchanged
shared instrumentation. These are four entries, not four independently proven
defects. `CS-HOST-REQUEST-ERROR-PRIVACY` remains open and blocks final safety
acceptance; no cookie/header value is copied to this evidence or candidate.

## Shared practice and closing checks

The unchanged eight-case practice entry runs separately through the retained
temporary `/tmp/coding-technical-practice.mjs` wrapper. It starts the existing
`startStackSupervisor()`, propagates the real proof exit and stops only its
owned processes in `finally`; it adds no product lifecycle or CLI.

The complete practice gate exits 0:
`apps/web/test-results/coding-surface-refoundation/host-solving-1fiE7z/report.json`,
candidate `candidate-1IY8wB`. All eight original A3 IDs pass, including both
families' owner-200/learner-403 protected reads, practice isolation, cancellation,
context separation, narrow layouts and owned runtime cleanup. The report
records zero private leaks, browser errors, cross-academic practice effects,
surviving client workers or cleanup errors, with 24 captures.

The same read-only Auditor verifies its complete source oracle, exact candidate
projection and all 20 source/built hashes. The official audit is repeated
after practice teardown; its 19 hashes still match, for 39 combined fingerprint
comparisons, not 39 distinct files. See
`/tmp/coding-submission-practice-audit.json`. Raw practice report SHA-256:
`9f842017babb3ea8aa5e850a61dddd06d8cc50af6ae7f627beaf2faefdc866ec`.
The private `/tmp/coding-submission-practice.log` has no request-error entry;
that does not repair the shared instrumentation defect observed elsewhere.

Both test-owned stacks stop normally and leave ports 3000/8080 free; existing
Docker infrastructure and unrelated services stay untouched. Full-web strict
types pass with an 8192-MB Node heap ceiling after teardown:
`/tmp/coding-submission-full-web-types.log`, exit 0. This is a typecheck, not a
production build or current remote-CI result. Earlier native/backend/security
qualifications retain their original source scope; none is described as a
new run from this test-harness-only extension.

The final documentation checks pass: `git diff --check`, exit 0, and the
read-only `/tmp/audit-coding-current-links.mjs` checks 111 Markdown documents
and 595 relative links/anchors with no missing target or anchor. These
structural checks do not promote a runtime, human or CI gate.

## Remaining obligations at this recorded source

Both families' TIMEOUT/CANCEL/WORKER cases remain unqualified application
work. The shared-host privacy blocker, failed whole C3, B2 feedback/contrast,
access, regrade/override/gradebook, human review and final build/CI gates are
unchanged. Previous nine/13-case reports keep their actual source/oracle
identity; the stricter current mapper cannot retroactively certify them.
Subsequent WORKER qualification belongs to the linked worker evidence, not
retroactive promotion of this report.
