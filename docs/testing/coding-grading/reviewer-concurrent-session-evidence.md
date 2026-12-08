# Competing reviewer browser-action evidence

Date: 2026-12-08. Scope: 03-B3 / CS-ADR-098. Source: `4b5feb0820`
plus captured worktree. Status: bounded official/practice qualification,
audits and final checks pass. Visual source-paint attribution stays open.
The implementation is committed in `f9c1e6fd7b`; reports retain their original
`4b5feb0820` plus worktree source, not a rewritten commit identity.

## Boundary and independent oracles

Reuse the existing four ordinary function/standard-io flows, same real Member
owner and two independently authenticated contexts. Installed Next's
`server-actions.md` documents sequential dispatch per client, not a global
server queue. Each actual browser review POST waits at a test-only barrier
until both are present; both are then forwarded without changing URL, method,
body, headers or response. Request timing must show no response before release.
This proves overlapping client requests, not simultaneous database instructions.

Use distinct valid feedback and the same frozen score/submission/round. The
persisted authorized runtime selects the winner, never a forced browser order.
Require one finalized form, one explicit conflict retaining score/feedback,
unchanged independent submission, frozen identity, one finalized round and
withheld learner result. Afterwards retain the original ordered stale UI and
valid API-409 probes, canonical reload, explicit release and fresh-session
learner feedback with the winning content. All original 21 official/eight
practice cases and preceding navigation/access/runtime observations remain.

Match the structured action arguments against the exact submission, intended
feedback, code-item score and nonempty idempotency key. Unrelated background
actions must pass through their existing interceptors, not count as reviews.
The helper does not serialize these private arguments into the report.

Only nine existing test/proof/contract/mapper files change, plus plan/evidence
documents. No product, generic grading policy, backend/schema, SDK/IDE,
authentication, dependency, dev command or human lifecycle CLI changes.
Candidate conversion remains allowlisted and cannot promote canonical status.
Different staff, groups and release/regrade races remain separate obligations.

## Contract-first checks

Before implementation, two independent Node tests execute and fail, exit 1,
zero skips: the full official oracle accepts a missing `reviewerConcurrent`
field (`Missing expected exception`), and the candidate incorrectly projects
21 passing rows from that incomplete source instead of zero. These are actual
assertion failures, not missing imports/bootstrap errors. The new evidence
interface passes strict learner-proof types before implementation.

The resulting 60 pure core/navigation/candidate controls pass with zero skips,
including missing/duplicate family/locale, every missing field, false flags,
invalid counts/schedule, incomplete sources and arbitrary private metadata.
No prior stable case ID or original oracle assertion is removed.

Two actual-Chrome controls pass, exit 0/zero skips. A local HTTP fixture waits
for both untouched action requests and accepts either selected winner in
separate trials, retaining each draft and its context cookie. Exact route
interceptors are removed after success. A missing second action aborts the
held first request with zero server POSTs; a subsequent action succeeds,
proving interceptor removal. Same-context misuse rejects before dispatch.
These are scheduler controls, not academic/API/authorization acceptance.

## Initial local gates, before the action-binding counterexample

All seven sequential gates exit 0/no signal. Run one heavy job at a time;
Node ceilings are 4096 MiB except full web types at 8192 MiB. .NET uses four
processors, one MSBuild worker and no compiler/server reuse. These are
ceilings, not forced memory reservations or proof of a measured RAM peak.

| Gate | Result | Private local log |
| --- | --- | --- |
| Strict learner proof, including scheduler and tests | passed | `/tmp/coding-concurrent-review-learner-types-2356088-e5dd2441.log` |
| Strict candidate proof | passed | `/tmp/coding-concurrent-review-validation-types-2356088-b1c2636e.log` |
| Full web strict types | passed | `/tmp/coding-concurrent-review-web-types-2356088-55643974.log` |
| Nine changed sources, unsuppressed lint | zero errors/warnings | `/tmp/coding-concurrent-review-lint-2356088-e0a48d9d.log` |
| Complete pure/actual-Chrome controls | 110 passed; zero skips/cancel/todo | `/tmp/coding-concurrent-review-controls-2356088-c53d4158.log` |
| Affected web | 380 passed / 36 files | `/tmp/coding-concurrent-review-web-2356088-ff7d5704.log` |
| Quiz/Grading contracts | passed | `/tmp/coding-concurrent-review-neighbors-2356088-c04ab953.log` |

The neighbor command is `pnpm grading:validation:contracts`: 54 web, 39
Node/MFA/lab, 16 Grading, 12 Quiz-adapter and ten C# tests pass. It is not full
Quiz/live-AI browser coverage, the whole API solution/security suites or CI.
No product/surface/SDK changes require a fresh native-library build here.

## Auditor counterexample and interrupted application

The first matcher recognized any Next action on the grading URL. An independent
Chrome control adds each client's background action before its review and an
existing route interceptor. It fails, exit 1/zero skips: both background
actions bypass their interceptor and count toward the barrier (`[0, 0]`
instead of `[1, 1]`). Academic UI success would not prove that the held requests
were the intended reviews. Preserve this expected observer RED.

The owned initial official run is interrupted with SIGINT before review
qualification. `host-official-g8box3` retains zero completed cases/flows, four
captures, route-fetch reset/retry/oracle errors and one closed-context cleanup
error. The wrapper exits 1/no signal. These are nonpassing interrupted results,
not a product-concurrency or startup diagnosis. Its log remains private at
`/tmp/coding-ui-denial-official-2367249-334cde2d.log`. The initial API host build
passes in 6m00.35s with zero warnings/errors; that does not certify the run.
No candidate was created. Raw report SHA-256:
`669072518b87037789cf011e3f9ea91325921a4f2f9a722a6fe1a357656c9d05`.

Recover only its owned `basic-coding` fixture through the existing web lab:
the reset wrapper exits 0/no signal, private log
`/tmp/coding-ui-denial-reset-2382706-ec3fb914.log`. No direct database writes,
unrelated course deletion or user-stack shutdown is performed.

The new action-target interface passes strict types before implementation.
Structured argument matching then retains background fallback and both
untouched competing review requests. Three focused controls pass, including
argument counterfactuals, both possible winners with background actions and
failed-barrier cleanup. Initial gates above retain their original source
scope; current complete local/host gates must be rerun, not relabeled.

## Corrected matcher local qualification

All seven current sequential gates exit 0/no signal, using the same resource
ceilings and zero lint suppressions. Source remains `4b5feb0820` plus its
new captured worktree; initial reports/gates above keep their original scope.

| Gate | Result | Private local log |
| --- | --- | --- |
| Strict learner proof, including target matcher/tests | passed | `/tmp/coding-concurrent-review-learner-types-2387791-f57fd839.log` |
| Strict candidate proof | passed | `/tmp/coding-concurrent-review-validation-types-2387791-eb06191f.log` |
| Full web strict types | passed | `/tmp/coding-concurrent-review-web-types-2387791-4362cfcf.log` |
| Nine changed sources, unsuppressed lint | zero errors/warnings | `/tmp/coding-concurrent-review-lint-2387791-04af9924.log` |
| Complete pure/actual-Chrome controls | 111 passed; zero skips/cancel/todo | `/tmp/coding-concurrent-review-controls-2387791-d93785ea.log` |
| Affected web | 380 passed / 36 files | `/tmp/coding-concurrent-review-web-2387791-1416f86f.log` |
| Quiz/Grading contracts | 54 web, 39 Node, 16 Grading, 12 Quiz-adapter, ten C# passed | `/tmp/coding-concurrent-review-neighbors-2387791-7128f289.log` |

## Complete official application qualification

`host-official-WEZbyv` / `candidate-YOGAT7` exits 0/no signal at
`4b5feb082036ec9de10d4dcc32cde0a11f47f4a2` plus the corrected captured
worktree. Private log: `/tmp/coding-ui-denial-official-2392490-66293d10.log`.
The API host build passes in 8.86s, zero warnings/errors. First full editor
readiness is 1.539s; neither this warm run nor the interrupted predecessor
attributes or fixes the separate initial-readiness finding.

All 21 original cases/eight flows pass. Four new family/locale observations
hold and forward both exact browser review actions, identify one canonical
winner and one retained visible conflict, then preserve all four ordered
stale UI/API-409/reload checks and actual release/fresh-session learner
feedback. No row prescribes a winning browser. All previous reviewer-local,
viewport, access, inactive/foreign tenant, technical recovery, frozen identity
and withholding observations remain mandatory and pass unchanged.

The exact audit matches all 84 source/built hashes, 196 unique nonempty PNGs
and the private sanitized candidate. Browser/private-marker/runtime-worker/
cleanup errors are zero; owned tenant archive and manifest/lock cleanup pass.
Three actual request-error hook events match CS-ADR-097's safe allowlist;
this does not audit unrelated loggers or attribute their stream-error cause.
Raw report SHA-256:
`ecd765dae281dd40a90909c230a29c4ae4daaf932e4e520b6c71cef21b65fe22`.
Canonical status is unchanged; this is not whole 03/04, human or CI approval.

## Unattributed visual observation, not waived

Inspect all eight new winner/conflict captures, plus the adjacent standard-io
Portuguese reload/ready pair. The winning release/result and losing retained
conflict are visible with no overlapping forms. However, portions of source
glyphs are absent in `standard-io-concurrent-review-conflict-pt-BR.png` and
`standard-io-stale-review-recovered-pt-BR.png` in the dark session. The adjacent
light `standard-io-incorrect-ready.png` shows the complete source. This is
not a general claim that every dark editor fails.

Track `CS-HOST-REVIEWER-DARK-PAINT`, provisional owner: web/Monaco consumer and
capture harness. The complete DOM-line comparison, frozen API bytes, actual
execution and academic oracles pass; they do not prove correct glyph painting.
The evidence cannot yet distinguish product rendering from capture/compositor
behavior or attribute it to the earlier dark-capture finding. Preserve the
private originals. Reproduce it before final 03-C/human source-readability
acceptance; do not silently dismiss it as optional phase-06 polish or change
Emception without a causal owner. The concurrency/state qualification above
does not certify this unresolved visual behavior.

## Complete practice qualification and re-audit

`host-solving-kSlpKc` / `candidate-zPTWwl` exits 0/no signal at the same
source, passing all eight unchanged practice IDs, four navigation and twelve
theme/diagnostic observations. The API host build passes in 8.80s, zero
warnings/errors. Private log: `/tmp/coding-ui-denial-practice-2435808-ec8c4f39.log`.
Academic/authoring mutations during practice and browser/private-marker/
runtime-worker/cleanup errors are zero. Exact audit matches all 33 source/
built hashes, 40 unique valid PNGs, candidate and owned cleanup. There are
zero hook log events; zero events alone is not a privacy qualification.
Raw report SHA-256:
`5350e11f2aca0949493aa882863fb1b663894635bde2693dd4182e8a762afdd1`.

Re-auditing the official report after practice still matches all 84 hashes,
196 captures, exact candidate and owned cleanup, including three allowlisted
hook events. That is 117 scoped hash comparisons, not distinct files. Neither
source identity is rewritten or canonical status promoted.

## Final post-host checks

All five final sequential gates exit 0/no signal against the frozen source:

| Gate | Private local log |
| --- | --- |
| Strict learner/matcher proof and tests | `/tmp/coding-concurrent-review-final-learner-types-2443957-7b2f05d4.log` |
| Strict candidate proof | `/tmp/coding-concurrent-review-final-validation-types-2443957-b488a729.log` |
| Full web strict types | `/tmp/coding-concurrent-review-final-web-types-2443957-8f4138bb.log` |
| Nine-path unsuppressed lint | `/tmp/coding-concurrent-review-final-lint-2443957-c035a4b7.log` |
| Source scope and local links | `/tmp/coding-concurrent-review-final-source-and-links-2443957-571ce803.log` |

Only nine existing test/proof/mapper files and eight documents change. The
scope audit finds no prohibited additions, product/backend/SDK/IDE changes,
dependency/dev-command changes or canonical promotion. Local file links and
`git diff --check` pass; Markdown anchors are not requalified. The first scope
audit's sandbox could not spawn Git (`EPERM`); its read-only rerun outside that
restriction passes, not a product RED or a relaxed source rule.

After both owned API/web stacks stop, ports 3000/8080 bind and close on both
`127.0.0.1` and `::1`; no process is killed by these probes. Final prose does
not change the qualified source or relabel either report's commit/hashes.
Preserve the visual observation, original startup/C3 findings, groups/distinct
staff, remaining access, failed-editor/boot, regrade/override/gradebook and
human/CI gates. No whole-phase promotion, production Next build, whole API
solution/security run, new native SDK build or CI pass is claimed.
