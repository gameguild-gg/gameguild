# Develop integration qualification

Date: 2026-12-16. Scope: the authorized 03-C / E2E-06 integration follow-up;
existing CI work remains tracked by
[#1538](https://github.com/gameguild-gg/gameguild/issues/1538).
Status: merge committed locally and affected regressions pass. Required C3,
current complete full, human and official CI/quality acceptance remain open.

## Source and preservation

The user authorized integration after the running Coding smoke completed. That
[pre-integration proof](./profile-entry-evidence.md#pre-integration-core-qualification-2026-12-16)
passes at clean `dce18d8eeea627823de818fa108eddc01d177a9e`, not the later merge.
The canonical develop ref initially advanced four commits to `f8cae351c3`.
During the smoke, `5d4fcbf89a` added the same semver repair already implemented
here. That fifth commit changes only the two existing pnpm inputs.

Merge `d6ab1cb08e698620a263ad99ebae279ea038a1c2` has parents `dce18d8eee`
and `5d4fcbf89a5fc9b9e2c7796d90099be0fd36d090`; its tree is
`593abcae4a7a1b65909d5f5652edcc678c5529cc`. There are 215 upstream changed
paths and 212 staged changes relative to the previous branch head.

- The only conflict was the authoring browser entry. Preserve the current
  eleven-line complete-authoring wrapper, byte-identical to our previous head;
  do not revive the removed IDE/admin driver merely to port its old login URL.
- The proxy tests retain our seven isolation-header controls and develop's
  forwarded-request-header assertion. The implementation remains develop's.
- Both suppression-removal sets are preserved. Structured comparison verifies
  no new/increased suppression. Our lockfile/workspace remain byte-identical
  to the previous head, including Coding importers and the semver correction.
  Whole branch/develop lockfiles were not identical before the three-way merge.
- All 210 upstream-only paths retain develop's exact bytes, including deletions.
  Coding/Grading/Quiz packages, the independent SDK/IDE and preserved UI, API
  production source/migrations, global preference owners and development
  commands have no change from our pre-merge head.

`/tmp/coding-develop-merge-audit-20261216.json` records that preservation audit.
The PR-scope whitespace check against `5d4fcbf89a` passes. The broader comparison
against our previous head retains exit 2 for a blank line at EOF in
`governance/08-investor-strategy.md:77`. That document is exactly develop's;
the user authorized integration, not custom repairs in foreign ownership.
Do not report the broader check as green or remove another developer's text.

## Actual local gates

The eight light gates ran on the exact staged merge tree above. The later ten
serial gates ran on clean committed `d6ab1cb08e`. Their receipts and the
read-only self-audit verify every selected result/log hash, 11,605 captured
source hashes in the committed run, native TRX identities and owned cleanup.
Counts describe separate layers; overlapping tests are not added capabilities.

| Gate | Actual result |
| --- | --- |
| API client | build, complete strict types and 1,824 tests in 118 files pass |
| Affected web plus Coding host/bridge | all 39 changed web test files plus the existing host/bridge selection: 721 tests in 50 files, no skips |
| Coding catalog and validation types | 188 controls and strict types pass |
| Original authoring and changed lab controls | 18 tests pass, including the four original C3 contracts; not a live C3 pass |
| Merge-owner ESLint | both reconciled executable paths pass with no cache, inline configuration or suppression; retain the existing root-context Pages-directory advisory |
| Full backend solution | zero warnings/errors, 389,840 ms after restoration; one MSBuild worker, no shared compilation |
| Required backend security suites | Authentication 4,843; Authorization 2,833; API architecture/security plus the new rate-policy regression 307; no skips |
| Wallet package changed by develop | strict types and all 125 tests in twelve files pass |
| Quiz/Grading contracts | all 171 tests pass, original selections unchanged |
| Production web | full TypeScript and 345 static pages pass, 228,268 ms |
| Basic Quiz browser regression | original two review flows plus eight authoring/question-type tests pass, one worker, 323,261 ms |

Receipts:

- Light gates: `/tmp/coding-develop-integration-gates-ZtHlwp/report.json`;
  SHA-256 `f344bfc66eeb2ba2b528e24134a2f0c77869e3f2fb2680e61013cc23f1984f17`.
- Committed gates: `/tmp/coding-develop-integration-heavy-t3VmVX/report.json`;
  SHA-256 `03e47bc818888750cf161ba8dc4c9951ca34daa36e43643efb14a6eb8127f259`.
- Self-audit: `/tmp/coding-develop-integration-audit-20261216.json`;
  SHA-256 `a1c56789769a0928243bf6b9bc97dca9070f9edfa56a18dc01844edfd61289da`.

Retain the first failed build in
`/tmp/coding-develop-integration-heavy-DO5Ay1/report.json`. Its invocation
incorrectly assumed a complete NuGet restoration and used `--no-restore`:
97 projects report only NETSDK1004 missing-assets errors, not C# errors.
Normal serial `dotnet restore apps/api/GameGuild.sln` restores those projects;
the same warning-strict build then passes. No source, type, analyzer, restore
policy or test assertion was relaxed. The original failed log remains intact.

The .NET gates use `DOTNET_PROCESSOR_COUNT=2`, disabled node reuse/shared
compilation and serial MSBuild/test commands. The web build retains its existing
one-worker configuration; its V8 ceiling is 13,568 MiB, derived from 70% of the
then-available 19,396 MiB RAM, not preallocation or a RAM-plus-swap budget.
No development launcher, program execution budget or SDK build/release policy
changes. No global process kill or unrelated service shutdown was used.

## Diagnostics and acceptance

Both Quiz manifests were absent before execution and removed through the web
lab afterward; owned API/web ports are free. The successful smoke log still
contains **twelve `Error: aborted` occurrences and six `uncaughtException`
labels**. These literal counts do not identify requests or establish a cause.
Keep `CS-HOST-QUIZ-AUTHORING-RESET` and earlier unclassified host findings open;
do not conflate them with the separately attributed, user-deferred C3 actions.
The log SHA-256 is
`5990a3da6e531f3dc1aa4da35507f81d3163bc7b33dbe3c4899557f09d95cc6f`.

The complete Coding smoke was not repeated after the merge. Its 36-case result
retains `dce18d8eee`; the earlier isolated five-obligation proof retains
`54300ae566`. Neither becomes a current passing full by report replay. Required
C3 remains failed/unwaived and full is not blindly repeated behind that owner
deferral. On 2026-12-16 the user explicitly confirmed that the complete
[human academic walkthrough](./manual-core.md) has not been performed.

Read-only remote observation at 18:44 Sao Paulo time still shows draft
[PR #1492](https://github.com/gameguild-gg/gameguild/pull/1492) on `dce18d8eee`,
with `dirty` mergeability. Its reported PR base remains `28febce94e`, while the
canonical develop ref is `5d4fcbf89a`. The old-base comparison was not evidence
about current develop or a GitHub mergeability defect. The local conflict is
resolved; the remote cannot reflect an unpublished merge.

That published head has four checks: Codacy `153725895853` is `action_required`
with 2,614 findings/50 exposed annotations; GitGuardian is neutral/incomplete;
greeting and NuGet submission succeed. No current required PR Verify pass is
present. Keep [#1539](https://github.com/gameguild-gg/gameguild/issues/1539)'s
quality-owner triage and full finding review open. Hosted-only sign-in/bundler
probes were not run locally; no hosted flag/trigger or scanner rule was changed.
No push, PR mutation, CI dispatch, canonical promotion or whole-03/04 acceptance
was performed. Next: publish the reviewed source when authorized, obtain actual
CI/quality evidence, and complete the separately owned C3/full and human gates.
