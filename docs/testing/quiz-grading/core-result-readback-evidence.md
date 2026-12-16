# Basic Quiz result readback

## Scope and invariant

CS-ADR-110 / D-04-27 closes only the source-inspected G-QUIZ-CORE coverage gap.
The baseline is `b9f5640122`, initially clean. Existing automated and automated-
instructor workflow IDs and the complete selected smoke remain unchanged.
No new product requirement, canonical promotion or advanced matrix is implied.

Keep the existing protected web lab, manifest-owned cleanup, real Member
personas, original authoring/test-run/outsider/question/score/disabled-submit
assertions, and nonzero failure propagation. No authentication, SDK, product,
schema, migration or platform-module change is authorized by this slice.

## Contract before implementation

1. Before manual release, the selected learner's exact gradebook article says
   `Graded, awaiting release`, not a score. Neither overall nor item feedback written
   by the instructor may appear in that learner page.
2. After release, the same article contains the exact expected score. When the
   instructor supplies overall feedback, that exact text must appear in this
   article. Automated feedback may legitimately be absent.
3. Reload the actual current gradebook document once and repeat those checks.
   Do not substitute navigation for refresh.
4. Create a separate browser context without inherited storage, sign in using
   the same learner's ordinary credentials, and verify the session's user and
   tenant against the manifest. Repeat gradebook and restored-attempt checks.
5. Retain restored questions and disabled submission; verify configured item
   feedback on the corresponding question, not merely elsewhere on the page.

Test helpers live only in `e2e/learning/quiz-grading/support`; the owning Quiz
spec imports them. They never import Code helpers or change grading policy.
Independent real-browser controls must reject a score in another article,
missing/wrong feedback, premature disclosure, and wrong actor/tenant. Legitimate
released zero and absent automated feedback must pass. Controls are harness
proofs, not authenticated product evidence.

## Qualification, 2026-12-10

The bounded functional G-QUIZ-CORE regression is locally qualified at the
baseline plus the five captured test/helper files. This is not error-free host,
canonical capability, human or final parts 03/04 acceptance.

| Gate | Result and qualification |
| --- | --- |
| Contract-first controls | declared helpers compile strictly before behavior; both independent tests first fail against unimplemented contracts, then both pass in actual Chrome with the positive/negative fixtures |
| Strict helpers | installed TypeScript, `--ignoreConfig --noEmit --strict --allowJs --checkJs`, NodeNext/ES2022 and existing Node types: exit 0 for both new files |
| Unsuppressed scoped lint | root ESLint, all five affected executable files, `--no-inline-config --max-warnings 0`: exit 0; no suppression change |
| `pnpm grading:validation:contracts` | exit 0, no skips: 92 web + 41 support/MFA (including the two new controls) + 16 grading + 12 Quiz adapter + 10 backend contracts = 171 tests |
| `pnpm grading:validation:smoke` | exit 0, no skips: two review workflows plus four authoring and four question-type tests; original full selection retained |
| Required AGENTS security/architecture | existing owner selections pass after smoke: 587 Authorization + 833 Authentication + 8 API architecture tests; no skips, `-warnaserror`, one MSBuild/test worker and four process CPUs |
| Owned lifecycle | both scenarios reset through the existing protected web lab; active manifests, storage-state secrets and locks absent; owned API/web no longer respond on 8080/3000 |
| Exact-source audit | nine tracked source/control hashes match both command receipts and current disk; 36 actual PNGs have valid dimensions and retained hashes |

Both review workflows observe withholding, released gradebook, one real
gradebook reload and a separately authenticated same-Member session. The
instructor workflow writes and reads back exact overall and per-item feedback.
Restored questions and disabled submission remain mandatory in both released
browser contexts. Automatic feedback is not artificially required to exist.
The extra question-type selection remains SINGLE_CHOICE, FILL_IN_THE_BLANK/TEXT,
ESSAY and MATCHING; no full Quiz matrix or live AI provider was started.

The two reviewer result captures were inspected visually at the actual desktop
viewport. That does not establish mobile or comprehensive human usability.
The supervised API project builds complete with zero warnings/errors in
3m51.05s and 9.49s. This is not a new full-solution or production Next build.
The first compiler server retained about 13 GiB after compilation; its ordinary
`dotnet build-server shutdown --vbcscompiler` released it before browser work
continued. No runtime limit or dev command changed.

### Immutable execution receipts

- Initial developmental contracts: `/tmp/quiz-core-contracts-eQ2SK3/receipt.json`.
  The command's tests exit 0 but the source guard is false because final helper
  controls/label alignment were still being completed. Retain it as unqualified,
  not as final-source acceptance and not as a product failure.
- Final frozen contracts: `/tmp/quiz-core-contracts-ErEvCQ/receipt.json`.
- Complete frozen smoke: `/tmp/quiz-core-smoke-cZwfVz/receipt.json`.
- Required security/architecture commands and exact filters:
  `/tmp/quiz-core-post-host-RZRpJI/summary.json`; all three exit 0.
- Independent final audit: `/tmp/quiz-core-audit-xzpDku/report.json`, SHA-256
  `757b9d5cb809bb48b4dcde7c0f69c3ead127953d21771612bda7c6b706c045ab`.
- Review candidate:
  `apps/web/test-results/quiz-grading-validation/f4887b58-b9c4-4a85-ba6f-669654e8eb40/report.json`,
  SHA-256 `b14ce2b958c1c30822635fcd305249dcdde8fac973342219e7ee7a23390c4f8a`.
- Question-type candidate:
  `apps/web/test-results/quiz-grading-validation/ba1ccbe4-ee93-4535-8ff7-9604da8cd426/report.json`,
  SHA-256 `b812a393e3c1e5d89d226d04c591b1f6a8242d27b837ce3fdb4d15622001d90f`.

The review candidate retains `QG-REVIEW-AUTOMATED-001` and
`QG-REVIEW-AUTOMATED-INSTRUCTOR-001`; the second retains
`QG-ITEM-SINGLE-CHOICE-001`, `QG-ITEM-FILL-TEXT-001`,
`QG-ITEM-ESSAY-001` and `QG-ITEM-MATCHING-PARTIAL-001` with both owning browser
spec executions. Reports remain candidates. The existing capability-status
snapshot and catalog are byte-unchanged; this audit does not promote them.

## Open host observation: `CS-HOST-QUIZ-AUTHORING-RESET`

The same successful smoke log prints ten `Error: aborted` headers, four tagged
`uncaughtException`, with `ECONNRESET` and only ignore-listed frames. These are
printed-header counts, not ten independently identified failing requests.
They occur during the four existing authoring reopen tests, not the two
newly strengthened review/result flows. Preserve the full private log:

`/tmp/quiz-core-smoke-cZwfVz/run.log`, SHA-256
`7b58b442b3ee75d77d14d5c1fb11e28dca86d74da3fd31ae2ebe7b212fef3c41`.

State: **open, unclassified host/integration observation**. Passing functional
assertions do not repair or certify away uncaught server diagnostics. No
request/transport lifetime cause, affected preference action, Emception cause,
or grading defect is proved. Do not merge this finding into the older offline
preference or generic action-response finding merely because symptoms resemble
them. Do not suppress logs, weaken a test or modify authentication/SDK policy.

Before final error-free host acceptance, reproduce the existing authoring
reopen/close path and correlate actual request completion/cancellation through
sanitized existing observability. Identify the owner and independent RED before
a minimal repair; preserve the existing complete C3 oracle and original logs.
This follow-up stays in 03-C/04 integration, not in environment or UI expansion.

## Final shared-source regression, 2026-12-12

Clean source `54300ae5662080d37fd5a7b586397c58f0c7c116` passes the complete
171 contract tests in `/tmp/coding-access-gates-rh5r3y/report.json`, alongside
the required security selections 587/833/8. Actual
`pnpm grading:validation:smoke` then passes **10/10** with one worker: both
original review workflows and all eight selected authoring/question-type tests.
The complete original selection and result-readback oracles remain unchanged;
this is neither the full Quiz matrix nor a live-AI run.

Receipt: `/tmp/coding-final-quiz-smoke-NRd8rD/report.json`, duration 307,131 ms.
Log: `/tmp/coding-final-quiz-smoke-NRd8rD/smoke.log`, SHA-256
`2aa4460feff423b2e0c430ed53cb57270bc980f4851899ff04721c1720c74a1b`.
Both scenario manifests are absent before execution and removed after the
protected lab teardown; owned API/web ports are free. Source commit, worktree
and canonical snapshots remain unchanged. Builds and Code-source evidence are
separately recorded in the [profile ledger](../coding-grading/profile-entry-evidence.md).

The successful current log still prints **one `Error: aborted` header and two
`uncaughtException` labels**. These literal counts do not identify independent
failing requests or establish a cause. `CS-HOST-QUIZ-AUTHORING-RESET` stays
open/unclassified, with its original logs retained. Functional regression
passes; error-free host, C3, human, CI and whole-03/04 acceptance are not claimed.

## Dependency maintenance regression, 2026-12-16

Baseline `9047a9dc2e` plus the exact semver/security-test worktree. The
[paired maintenance ledger](../coding-grading/semver-ci-unblock-evidence.md)
owns dependency scope, independent REDs, preserved failures and build evidence.
No Quiz product/helper/spec/catalog assertion changed. All 171 contracts pass
after installation; the original full basic smoke passes **10/10**, no skips,
one worker: both review flows and eight selected authoring/question-type tests.
Withholding, exact released feedback, actual gradebook reload and separately
authenticated same-Member readback remain required by the unchanged driver.

Receipt: `/tmp/coding-quiz-current-smoke-TIFIoz/report.json`, 685,523 ms; log
SHA-256 `65e48af050833069eed3aea00103f98f924ded1fd067eaa7855daa78d5ee5e93`.
The review and question-type journals contain respectively two/eight passed
executions, with hashes
`93df694a7288a9ac59cdc2d71043eab0cc0a54c673577df60fd0701c1214f647` and
`caeae0896f421aa77c8c29f6ddce71b7c390460d7f28b44c3056163bec8d91fd`.
All 16 source hashes and the recorded worktree remain unchanged throughout;
both manifest-owned scenarios are reset through the web lab, and owned API/web
ports are free. Both supervised API project builds have zero warnings/errors.
This is not a new full-solution/backend-security-suite or full Quiz/AI run.

The log still retains **ten `Error: aborted` occurrences and two
`uncaughtException` labels** during authoring. These are literal occurrences,
not ten proven requests. `CS-HOST-QUIZ-AUTHORING-RESET` stays open/unclassified;
no preference/transport/SDK cause or repair is inferred. Basic functional Quiz
regression passes; error-free host, separate C3, human, official CI, canonical
promotion and whole 03/04 acceptance remain unproved.

## Develop integration regression, 2026-12-16

Clean merge `d6ab1cb08e` passes all 171 contracts and the unchanged basic
`pnpm grading:validation:smoke`: **10/10**, no skips, one worker. Both review
flows and all eight selected authoring/question-type tests retain their original
oracles. The [integration ledger](../coding-grading/develop-integration-evidence.md)
owns exact source/build/security evidence and the initial NuGet preparation
failure. Receipt: `/tmp/coding-develop-integration-heavy-t3VmVX/report.json`;
smoke log SHA-256
`5990a3da6e531f3dc1aa4da35507f81d3163bc7b33dbe3c4899557f09d95cc6f`.

Both manifests are initially absent and removed through the web lab afterward;
owned API/web ports are free. Twelve `Error: aborted` occurrences and six
`uncaughtException` labels remain open/unclassified, not proven request counts
or an error-free-host/C3 repair. No full Quiz/AI run, post-merge complete Coding
profile, human/CI approval or canonical status promotion is inferred.
