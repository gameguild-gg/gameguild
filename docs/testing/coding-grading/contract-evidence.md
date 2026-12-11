# Coding contract qualification

Scope: 03-A1 / CODE-E2E-03, recorded on 2026-12-05 from `ad0ed4fc22`.
This is a contract-layer evidence map. HTTP authorization, real-worker results,
release and gradebook retain their separate catalog obligations.

## Specification

For both `function` and `standard-io`, the same authored wire fixture must
preserve the problem, public/private tests, stable IDs and reference solutions
through publication. Public delivery removes private files/tests and reference
solutions. A learner response replaces only public mutable text files, preserves
its text exactly and never supplies a score. Relative and supported workspace
aliases refer to the same authored file; duplicate aliases are rejected.

The publication boundary rejects an unknown definition type, version or
exercise family. The response boundary rejects an unknown envelope version,
content type or payload schema. Adapter/handler resolution and frozen executable identity
reject unknown values before execution. An incompatible response cannot create
an academic result.

The existing publication fixture and suites remain authoritative. A shared
response corpus will close the missing cross-language input/expected-output
mapping. Its expected file maps and rejection decisions are literal fixture
values, independent of either implementation. It contains synthetic text only.
Each row runs in both families. No production behavior change is planned unless
the independent checks reproduce a divergence.

## Existing assertion owners

| Case | TypeScript assertions | Backend assertions | Limit |
| --- | --- | --- | --- |
| `CG-CONTRACT-PARITY-001` | `coding-publication.test.ts`: shared wire problem/IDs and exact configuration; `authoring-publication.test.ts`: immutable publication | `CodePublicationMetadataTests.SharedWireContract_RoundTripsProblemReferenceAndStableIdentities`; `CodeExecutionConfigurationAdapterTests.ProjectionAndDelivery_PreserveExactExplicitConfigurationAndRedactOnlyProtectedData`; `CodePublicationRevisionTests` | Unit/domain persistence evidence; no HTTP acceptance |
| `CG-CONTRACT-IDENTITY-001` | `adapter.test.ts`: canonical binding, incompatible execution reports; coding schema/publication negatives | `CodeGradingAdapterContractTests`: canonical resolver, handler/toolchain rejection; `CodeExecutionConfigurationAdapterTests`: invalid configuration rejected before executor invocation | Extend the missing shared envelope negatives; official endpoint negatives remain separate |
| `CG-PROJECTION-PRIVATE-001` | coding projection and published wire canaries, adapter response permissions | `FrozenDelivery_IncludesProblemButNoNestedPrivateCanary`, response permission checks and `OfficialExecution_NeverReceivesTheTeacherReferenceReplacement` | Real owner/learner reads retain their A3 proof; HTTP tampering/log/storage checks are not inferred |

## Allowed changes and gates

- Shared response fixture in `grading-adapter-code/fixtures/`, one host contract
  test consuming the real bridge/adapter and the corresponding CodeAdapter test.
- The existing CodeAdapter project may embed that fixture. Existing identity
  tests may gain missing family/negative parameters without changing their oracle.
- Include the new host contract test in the existing strict validation proof
  config so its types are checked even though the application config excludes
  unit-test files. Keep the complete web typecheck as a separate gate.
- Catalog/report integration may name the bounded evidence; canonical statuses
  stay unchanged. Record exact executed tests, counts, exits and source hashes.
- The full web check reproduced nine `TS5097` errors in the committed E2E-01
  catalog imports. Extend the allowed scope to `apps/web/tsconfig.json` to allow
  direct TypeScript-extension imports with the existing `noEmit` mode. The
  dedicated proof configs already allow these Node-native imports. Keep every
  source included and all strictness settings; rerun the full web check.
- Run `G-CONTRACT`, `G-CATALOG`, the applicable CodeAdapter/Courses and mandatory
  security/architecture checks from `G-API`, plus changed-path strict lint/types.
  Heavy .NET builds run sequentially with one MSBuild worker and four logical
  processors on this 12-core machine. Preserve the user's development stack.

## Reproduce the selected checks

Run the shared host corpus and existing publication assertions:

```bash
pnpm --filter @game-guild/web exec vitest run src/lib/coding-assignment/code-contract-parity.test.ts src/lib/coding-assignment/coding-publication.test.ts --maxWorkers=1 --reporter=json --outputFile=test-results/coding-grading-validation/contracts-web.json
pnpm --filter @game-guild/coding typecheck
pnpm --filter @game-guild/coding test --maxWorkers=1
pnpm --filter @game-guild/grading-adapter-code typecheck
pnpm --filter @game-guild/grading-adapter-code test --maxWorkers=1
pnpm --filter @game-guild/web typecheck:coding:validation
pnpm --filter @game-guild/web test:coding:validation:catalog
NODE_OPTIONS=--max-old-space-size=8192 pnpm --filter @game-guild/web exec tsc --noEmit --pretty false
```

For the backend, run these projects sequentially. Each command uses
`env DOTNET_PROCESSOR_COUNT=4 dotnet test <project> --no-restore --nologo -m:1
-nr:false -p:UseSharedCompilation=false -p:TreatWarningsAsErrors=true`, followed
by its filter below and `--logger 'trx;LogFileName=<name>.trx'
--results-directory /tmp/coding-contract-qualification`. Project paths are
`apps/api/tests/<name>/<name>.csproj`.

| Project / report | Exact test filter |
| --- | --- |
| `GameGuild.Learning.Assessments.CodeAdapter.UnitTests` / `code-adapter.trx` | no filter; full suite |
| `GameGuild.Learning.Courses.UnitTests` / `courses.trx` | `FullyQualifiedName~Coding` |
| `GameGuild.Identity.Authorization.UnitTests` / `authorization.trx` | `FullyQualifiedName~Security\|FullyQualifiedName~ResourcePermissionAuthorizationFilter` |
| `GameGuild.Identity.Authentication.UnitTests` / `authentication.trx` | `FullyQualifiedName~Security\|FullyQualifiedName~TenantAccessContextResolverTests\|FullyQualifiedName~ApiKeyCrossTenantAccessTests\|FullyQualifiedName~SignInComplianceGateCrossTenantTests` |
| `GameGuild.API.UnitTests` / `api-security.trx` | `FullyQualifiedName~ModuleDependencyDirectionTests\|FullyQualifiedName~ControllerAuthorizationArchitectureTests\|FullyQualifiedName~GameGuildArchitectureAnalyzerTests\|FullyQualifiedName~Security` |

The backslashes in the Markdown table only escape the table separator; quote
the actual filter with plain `|` separators when passing `--filter`.

## Execution and bounded conclusion

03-A1's contract qualification passes locally. The final corpus has 40 executed
rows per language: four accepted responses, three rejected definition identities,
three rejected envelope identities and ten rejected response/tampering inputs,
each in both families. Eight rows map to parity, twelve to identity and twenty
to protected-response obligations in each language. These are bounded assertions
inside the three stable catalog cases, not 40 new capability IDs.

| Gate / selection | Passed | Failed / skipped |
| --- | ---: | ---: |
| coding package | 147 | 0 / 0 |
| TypeScript grading adapter | 16 | 0 / 0 |
| host shared corpus and existing publication assertions | 72 (40 shared) | 0 / 0 |
| CodeAdapter full suite | 242 (40 shared) | 0 / 0 |
| Courses coding selection | 392 | 0 / 0 |
| Authorization selected security | 176 | 0 / 0 |
| Authentication selected security/context | 177 | 0 / 0 |
| API selected architecture/security | 372 | 0 / 0 |
| catalog/evidence/legacy-map contracts | 15 | 0 / 0 |

Total: 1,609 tests across these distinct final selections. All commands exit 0;
applicable .NET builds use warnings as errors. Coding and adapter typechecks,
the strict validation proof including the new host test, the full web typecheck,
scoped ESLint with `--no-inline-config --max-warnings=0`, and `git diff --check`
also exit 0. ESLint uses each workspace's applicable configuration; no suppression
baseline or rule change was introduced.

`node /tmp/audit-coding-current-links.mjs` exits 0: 107 Markdown documents,
547 local links/anchors and no failures. The SDK/IDE, backend production
sources, historical archive and canonical capability snapshot have no diff.

`python3 /tmp/audit-coding-contract-evidence.py` independently parses the actual
Vitest JSON and VSTest TRX using structured parsers. It confirms all 40 exact
case/family pairs in each language, matching TRX result/definition/entry IDs,
complete passing counters and no omitted or skipped row. This local audit is
supporting evidence, not a replacement application or test runner.

The original CodeAdapter baseline executed 194 tests successfully before adding the shared
cases. Its initial sandbox execution could not open VSTest's local communication
socket; the same already-built assembly then executed successfully with local
socket access. That infrastructure failure was not a product assertion failure.

The full web check initially exhausted Node's default 4 GB heap. An isolated
8 GB rerun exposed nine TS5097 import diagnostics in E2E-01. Commit `5006cef0be`
corrects the resolution option with the existing `noEmit` mode. The subsequent
full 8 GB check exits 0; no source exclusion, suppression or relaxed type rule
was introduced. The shared test also belongs to the strict validation proof.

## Source and report identity

Measured code base: `5006cef0bea3478ce61b23275d39f8c928ed788c` plus the test,
shared-fixture and proof-config changes in this slice. The hashes below match
before/after the final runs. They distinguish this working-tree proof from
claims about a different commit or a deployed official runtime.

| Source | SHA-256 |
| --- | --- |
| `packages/features/coding/fixtures/coding-publication-cases.json` | `c55e0ed3bd9af7263c49c60f2bb204a81a850537eabbb494ce1a3291623d95b7` |
| `packages/features/grading-adapter-code/fixtures/code-response-cases.json` | `2fa6437c39fd7aa6cc393087023b5f7d6cde09d6ed3db90bca5245796719f59d` |
| `apps/web/src/lib/coding-assignment/code-contract-parity.test.ts` | `afb7e792a231db9d194cd7cc0733b28627b0d006e43099a0564341e42e36968d` |
| `apps/api/tests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests/CodeSharedResponseContractTests.cs` | `7434490734a1d7c17755a83f0b31b883915d8d173150df47b3590d43c36d5052` |
| `apps/api/tests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests/CodeGradingAdapterContractTests.cs` | `0acc30787b116788f8d2b310b8abb50bc323e9c421ee057089215ce4da468e51` |
| `packages/features/grading-adapter-code/src/adapter.test.ts` | `d43f8ced71f71582d23fe9a4abc41831d55ab6aa4142cabfd64875d8ae6d0904` |

Primary local reports:

- `apps/web/test-results/coding-grading-validation/contracts-web.json`:
  `685dc013c3ff4f41c7ed6cb92cfbfb6d05fcd287c4908f35ba32694f481c58e8`.
- `/tmp/coding-contract-qualification/code-adapter.trx`:
  `daecc96c03910b0ca66fdac78edb1dba9a0e403445d2a49026b842df2739e821`.
- Other TRX files use the report names listed above in the same temporary
  directory. Coding/adapter JSON reports are `coding.json` and `adapter.json`
  there. Raw reports stay local; these paths/hashes are not upload approval.

Built .NET identities observed after the gates (not an Emception runtime proof):

- `apps/api/tests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests/bin/Debug/net10.0/GameGuild.Learning.Assessments.CodeAdapter.UnitTests.dll`:
  `6e978abf986313a02cea97d018ce2bf6c46dfa32da89acee928ccbaae7c630e5`.
- `apps/api/Source/Modules/GameGuild.Learning.Assessments.CodeAdapter/bin/Debug/net10.0/GameGuild.Learning.Assessments.CodeAdapter.dll`:
  `cb05260379ee872d414ab9d4e4f993d19a286b51b2dbcc46e2a2cd948711644b`.

## Auditor disposition and next row

Builder and Auditor are the same agent in separate passes. Review confirms
literal independent expectations, positive controls using the same authored
fixtures, rejection before executor invocation, real assertion execution,
preserved generic grading boundaries and unchanged canonical capability status.
No SDK/IDE, platform policy, table or migration changed. The scoped production
configuration repair is the web compiler resolution setting described above.

No live browser, native WASM compiler, coding-specific HTTP negative, official
worker, release/regrade/override/gradebook journey or remote CI ran in this
qualification. The API security selection is a regression gate, not evidence
for those unexecuted coding cases. C3's global-preference failure remains open.

This slice handed off to 03-A2 for current-candidate/reference validation,
stale results, destructive-change cancellation and exact save/publication
acknowledgement. Its subsequent [authoring qualification](./authoring-evidence.md)
and the compact state own the current next action. Broader E2E-03 and all
human/CI gates remain open; this record promotes no catalog status.

## Subsequent source integration

CS-ADR-116 / D-04-33 later integrates only `CG-CONTRACT-PARITY-001` through
the complete original suites and actual controller as a distinct contract
source. The [parity ledger](./parity-source-evidence.md) owns its independent
REDs, retained failed xUnit-label attempt, fresh actual 72/282 pass, exact
identities and current remaining obligations. This dated qualification keeps
its original source, counts and bounded scope; related identity/private rows
are not automatically broader catalog or HTTP/academic acceptance.

CS-ADR-117 / D-04-34 subsequently adds
[identity service integration](./identity-source-evidence.md) to that same
complete source: 34 new backend SubmitAsync tests, preserving all original
72/282 rows in the current 72/316 suites. Its actual no-grade negatives and
canonical positives qualify only the declared service/contract boundary;
HTTP/auth, real execution, privacy storage/logs, human and canonical results
retain their separate obligations. Neither earlier qualification is relabeled.
