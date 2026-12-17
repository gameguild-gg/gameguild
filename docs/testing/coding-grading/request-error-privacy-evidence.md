# Shared request-error privacy evidence

Date: 2026-12-08. Owner: shared web host, `CS-HOST-REQUEST-ERROR-PRIVACY`,
CS-ADR-097 / part-03 safety prerequisite. Status: bounded complete official/
practice qualification, artifact/log audits and final source checks passed.
Source: `2ce0bebcd5` plus captured worktree; historical reports retain their
original source identity and privacy disposition.

## Boundary and contract

The existing `onRequestError` hook emits the whole request to console or
external telemetry, including credential-bearing headers. The repair changes
only this web hook and a pure web-local report builder. No authentication,
permission, grading, backend, schema/migration, SDK, IDE, dependency, environment
or dev-command change is made. Existing unrelated loggers are not refactored
or claimed audited by this slice.

Both sinks use the same serialized allowlisted report: `source`, timestamp,
known error kind, nullable SHA-256 fingerprint, known method and selected
framework route/context fields. `context.routePath` is trusted only as Next's
route-file template, never as an incoming URL. Reject query/fragment/control/
oversized templates. Incoming `request.path` and `request.headers` are not read.
Unknown properties and free-form message/stack/digest/cause are not emitted.
Fingerprint inputs are bounded diagnostic strings, never arbitrary object
serialization; unavailable hashing yields `null`, not raw fallback details.

This intentionally removes raw error messages/stacks from both sinks rather
than maintaining a fragile blacklist of credential names or code patterns.
Errors remain observable and correlated by kind, fingerprint and static route.
Do not claim that a fingerprint is a unique incident ID, stack trace, or root
cause. Telemetry is awaited with a five-second delivery timeout; rejection,
abort and non-2xx delivery fall back to the identical sanitized console event.
The builder uses Web Crypto, not a Node-only dependency. Browser execution is
a portability control, not full deployment qualification of Next's Edge runtime.

## Contract-first evidence

Before implementation, the real exported hook's two independent Vitest tests
fail against synthetic markers in request headers/path, error message/stack/
digest/cause and extra metadata. One asserts console privacy; the other asserts
outgoing telemetry privacy. Both execute, with zero skips, and exit 1 for the
actual disclosed marker, not a missing module or bootstrap failure. The new
report interface passes full web strict types before implementation; test-file
type qualification is separate below because the full web config excludes them.

A separate direct Node provenance test then fails with `Missing expected
exception` when either changed request-error owner hash is absent. The current
official/practice candidates now require both owner hashes; each complete host
captures them. No case/oracle is dropped or promoted by this source extension.

The direct hook suite passes 22 tests: observable allowlisted reports, safe
console/telemetry, identical fallback, actual awaiting, bounded transport,
unread request getters, known/unknown error kinds, repeatable/distinct hashes,
non-Error throws, hostile diagnostic getters, unavailable hashing, invalid
route templates, bounded Unicode diagnostics and circular error metadata.
All 56 focused core/navigation/candidate controls pass with zero skips.

The dedicated strict proof config also checks the new test files that the
full web config excludes. Its first run exposes a browser control's undeclared
`esbuild` import and implicit array type. Use the already-installed TypeScript
compiler and explicit string array instead; add no package or suppression.
The corrected strict proof passes. An initial browser pass also emits Node's
module-format warning from directly importing a `.ts` file. Replace that
self-derived expected report with an independent Node SHA-256 oracle; do not
change the package module mode or disable warnings.

## Quality gates and handoff

All eight sequential local gates pass, exit 0/no signal. One heavy gate runs
at a time, with `DOTNET_PROCESSOR_COUNT=4`, one MSBuild worker and no compiler
reuse; Node heap ceilings are 4096 MiB, except full web types at 8192 MiB.
These are ceilings, not forced RAM reservations.

| Gate | Result | Private local log |
| --- | --- | --- |
| Strict report, test and browser-control types | passed | `/tmp/coding-request-error-local-report-types-2219025-80c10322.log` |
| Strict learner-proof types | passed | `/tmp/coding-request-error-local-learner-types-2219025-1208051a.log` |
| Strict candidate-proof types | passed | `/tmp/coding-request-error-local-validation-types-2219025-59edfdaf.log` |
| Full web strict types | passed | `/tmp/coding-request-error-local-web-types-2219025-915741b0.log` |
| Seven touched sources, unsuppressed lint | zero errors/warnings | `/tmp/coding-request-error-local-lint-2219025-1b66e1af.log` |
| Node/actual-Chrome controls | 104 passed; zero skips/cancel/todo | `/tmp/coding-request-error-local-controls-2219025-77865a1a.log` |
| Affected web, including the 22 hook tests | 380 passed / 36 files | `/tmp/coding-request-error-local-web-2219025-086e1fc6.log` |
| Quiz/Grading contracts | passed | `/tmp/coding-request-error-local-neighbors-2219025-424a033c.log` |

The last gate is `pnpm grading:validation:contracts`: 54 web, 39 Node/MFA/lab,
16 Grading, 12 Quiz-adapter and ten C# tests pass. It is not the full Quiz/live-AI
browser suite, whole API solution/security qualification or CI. No backend or
surface/SDK source changes require a fresh native/library build in this slice.

## Complete official qualification

`host-official-xR7fUx` / `candidate-O02nnx` passes the unchanged complete
official entry, exit 0/no signal, at `2ce0bebcd54ff5cdcd6f49edc8a526c4093ba213`
plus its captured worktree. Private log:
`/tmp/coding-ui-denial-official-2229465-aec5c9f8.log`. The API host build passes
in 6m23.71s, zero warnings/errors. Original-sequence learner readiness reaches
the full editor/command oracle in 1.909s; this is not a demonstrated startup fix.

All 21 original cases/eight complete flows pass, including four ordered stale
reviews, eight reviewer-local/four actual console observations, four narrow
contexts, 28 same-tenant API/36 UI denials, 16 inactive API/20 UI denials,
32 tenant API/40 UI denials before and after release and ten scoped learner
reads. Existing cancellation, retry, frozen source/round, withheld results,
explicit release and fresh-session feedback remain mandatory; no academic
policy, deadline, browser or assertion is changed to qualify this repair.

The independent audit matches all 84 source/built hashes, 188 unique nonempty
PNGs and the exact private candidate. Browser/private-marker/worker/cleanup
errors are zero; the owned tenant is archived/inactive and manifest/lock cleanup
succeeds. Raw report SHA-256:
`22d3c79cbf29e2cbbe827e4fabf69a4850dc5af803514e880ed8c085a859ada0`.

Three actual `Request Error:` events are still observable. Each parses as the
allowlisted JSON report, with known `Error` kind, fingerprint and static route,
without incoming request/headers or raw error values. This is actual deployed
hook consumption, not inferred from an empty log or hidden error occurrences.
Three entries are not three proven independent incidents or attribution of the
underlying stream failure. The log/candidate/raw report remain mode 0600;
canonical status is unchanged. Images are integrity-checked, not new human UX
or translation approval. Unrelated loggers/Next's own diagnostics are not audited
by validating this hook's records.

## Complete practice qualification and re-audit

`host-solving-t8YBWx` / `candidate-tPxIh7` passes all eight unchanged practice
cases, four navigation and twelve theme/diagnostic observations, exit 0/no
signal. Private log: `/tmp/coding-ui-denial-practice-2298009-0ef42e99.log`.
Its API host build passes in 11.08s, zero warnings/errors. Academic/authoring
mutations during practice and browser/private-marker/worker/cleanup errors
are zero. Exact audit matches all 33 source/built hashes, 40 unique valid PNGs,
the private candidate and owned cleanup. Raw report SHA-256:
`d6c6a2a67927689fec5d5fe8389fb8169418e56ce769ecff7f3546eaf4405b88`.

Re-auditing the official result after practice still matches all 84 hashes,
188 captures, its exact candidate and archived-tenant/manifest/lock cleanup.
All three actual hook events have a non-null SHA-256 fingerprint and the
allowlisted fields; the zero-entry practice log is not the privacy proof.
There are 117 scoped hash comparisons, not 117 distinct files. Both reports
retain `2ce0bebcd54ff5cdcd6f49edc8a526c4093ba213` plus captured worktree, and
neither candidate changes canonical status. No production Next build, fresh
native/SDK library build, whole API solution/security or CI pass is claimed.

## Final post-host checks

All six final sequential gates exit 0/no signal against the same frozen source:

| Gate | Private local log |
| --- | --- |
| Strict report/tests | `/tmp/coding-request-error-final-report-types-2311423-b1c2d2ab.log` |
| Strict learner proof | `/tmp/coding-request-error-final-learner-types-2311423-e6a87e13.log` |
| Strict candidate proof | `/tmp/coding-request-error-final-validation-types-2311423-a11b8561.log` |
| Full web strict types | `/tmp/coding-request-error-final-web-types-2311423-b4049754.log` |
| Seven-path unsuppressed lint | `/tmp/coding-request-error-final-lint-2311423-feddabf6.log` |
| Source and local file links | `/tmp/coding-request-error-final-source-and-links-2311423-c0c8835d.log` |

The source audit covers 19 allowed files: eight source/config files and eleven
documents, with two production web owners, zero prohibited added source
patterns and no grading-policy, backend, SDK/IDE, dependency or dev-command
changes. All 240 checked local file links resolve; Markdown anchors are not
requalified. `git diff --check` passes. After owned API/web stacks stop, ports
3000 and 8080 bind successfully on both `127.0.0.1` and `::1`; every probe
socket is closed and no process is killed by the probes. Final prose recording
does not change the tested source or infer a new functional repair.

Retain the first learner-startup failure, C3's explicit unrelated disposition,
groups/concurrent review, broader access, failed editor/boot, regrade/override/
gradebook and human/CI obligations. This bounded repair neither closes 03/04
nor changes canonical capability status. Do not upload historical raw logs
containing real credentials; their earlier failed observation remains valid.
