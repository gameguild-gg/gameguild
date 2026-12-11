# Coding contract entry and remaining source obligations

Baseline: `ddc1dd9938`. Current row: 03-C1 / E2E-06. This bounded slice
registers the existing contract checks, not a new scenario lifecycle, runtime
driver, capability registry or passing academic candidate.

## Invariants and boundary

- Root `coding:validation:contracts` runs existing strict Coding/CodeAdapter
  types and tests, the validation catalog/controller/transport controls, the
  existing shared TypeScript corpus and the complete backend CodeAdapter suite.
- Keep checks serial and fail fast with their actual nonzero exit. Backend
  builds use one MSBuild worker, warnings as errors and one test worker. No
  application, Docker stack, browser compiler or data reset is required.
- Only root/package script registration and its direct independent tests may
  change. No production, authorization, schema, SDK/IDE or original oracle
  change. Never treat a unit-test pass as HTTP, runtime or human acceptance.
- Dependencies stay `package entry -> existing package/test commands`; no new
  runner abstraction, library, shell argument parser or human CLI is needed.
- No `any`, casts to bypass checking, rule suppressions, omitted tests, changed
  canonical status or automatic promotion of the remaining cases.

## Contract-first sequence

1. Specify the exact existing commands/order and resource/error policy here.
2. Add strict independent entry tests before registration. Verify the real
   package script using temporary process executables, not executing the real
   expensive suites inside those tests.
3. Require RED for the absent root entry, then minimally register it and its
   tests. Exercise serial success, every failed position and signal failure.
4. Run strict proof types, complete catalog checks, exact unsuppressed lint and
   the actual new root command. Record source/test counts and exits separately
   from required AGENTS security/architecture regressions.
5. As Auditor, verify unchanged catalog/source mappings/canonical files and
   existing command strings, exact source hashes and no owned jobs left behind.
   Update both implementation states and paired ADRs with the actual results.

## Eleven unmapped coding-completion obligations at this baseline

The executable catalog remains the authority. This table reconciles its
then-current eleven `source: null` entries with already recorded evidence and the
missing integration; it neither changes their oracle nor supplies a pass.

| Existing ID | Retained evidence | Missing automated source / disposition |
| --- | --- | --- |
| `CG-ACCESS-OUTSIDER-001` | official API/UI negatives in [UI access](./ui-access-evidence.md) | reconcile every declared read/write and persona against the full official observations before binding |
| `CG-ACCESS-UNENROLLED-001` | retained-ID pause/restore in [inactive enrollment](./inactive-enrollment-evidence.md) | reconcile missing/inactive enrollment and all declared operations, not merely a denied page |
| `CG-ACCESS-REVIEWER-001` | independent Member denial plus [staff review](./staff-review-application-evidence.md) and [revocation](./staff-review-revocation-evidence.md) | prove the catalog's ungranted-reviewer context separately from granted/revoked staff and require its whole oracle |
| `CG-ACCESS-TENANT-001` | [tenant aggregates](./learner-aggregate-tenant-evidence.md), official other-tenant API/UI checks | reconcile the complete declared protected operations; do not infer all tenant isolation from a subset |
| `CG-AUTHOR-VALIDATE-001` | [authoring](./authoring-evidence.md): real runtime reference/incorrect/stale checks | connect both-family runtime source plus contract/state checks with actual current provenance; ordinary save/publish host alone is insufficient |
| `CG-AUTHOR-RESET-001` | [authoring](./authoring-evidence.md): independent family/environment/starter cancel/confirm tests | preserve all transaction/stale assertions in an executed source adapter; no runtime or persistence claim from a mocked port |
| `CG-CONTRACT-PARITY-001` | [contract corpus](./contract-evidence.md), both languages and families | named command execution/provenance is not yet a complete catalog source; keep domain persistence distinct from actual HTTP |
| `CG-CONTRACT-IDENTITY-001` | [contract corpus](./contract-evidence.md) and official submission negatives | combine every declared identity boundary with original negative oracles before binding; no fallback by approximate case name |
| `CG-PROJECTION-PRIVATE-001` | [contract corpus](./contract-evidence.md), public practice and official tampering/privacy controls | reconcile private definition, workspace/storage/log/evidence and protected replacements over both families; no single contract pass promotes the case |
| `CG-EMCEPTION-CONSUMERS-001` | retained consumer gates and [current quality recipes](../../plans/coding-assessment-and-code-studio/03-coding-surface/QUALITY-GATES.md) | select actual affected SDK/IDE/runtime/artifact consumers at final source; not another SDK build for metadata-only work |
| `CG-MANUAL-CORE-001` | [human walkthrough](./manual-core.md); user confirmed code execution only | explicit human academic acceptance stays separate; automated contracts/screenshots cannot sign it off |

All original 59 cases, 50 coding-completion obligations, 39 mapped host cases
and 39 legacy assertion dispositions remain. The existing full-delivery
controller must still block before acquisition for unmapped/manual cases.
`coding:validation:smoke` and `coding:validation:full` remain unregistered in
this atomic slice. C3's failed authoring source and the owner-scoped global
preference deferral remain unchanged.

CS-ADR-114 / D-04-31's [runtime source](./runtime-source-evidence.md) subsequently
binds only `CG-AUTHOR-VALIDATE-001` to its complete six-case runtime oracle.
That source eligibility reduces current unmapped completion obligations to ten;
qualification remains tied to that slice's actual reports. The table and 600-
test count in this ledger retain its original baseline, not a claim that all
eleven are still source-null or that runtime evidence passes a host gate.

CS-ADR-115 / D-04-32's [transaction extension](./authoring-transactions-evidence.md)
subsequently binds `CG-AUTHOR-RESET-001` to the same strengthened full source,
requiring all six actual fresh-check/cancel/confirm rows and three additional
existing draft-owner hashes. Current eligibility is 41 mapped cases and nine
unmapped completion obligations, including the human walkthrough. Original
contract-entry counts and table remain tied to this ledger's baseline.

## Execution

The actual command exits 0 at `ddc1dd9938` plus the three captured root/package/
entry-test files. There is no source change during the gates. All original
package commands, test oracles, catalog mappings and canonical snapshots are
unchanged. The only executable additions are one root script and its direct
tests, appended to the existing catalog entry.

| Gate | Actual result |
| --- | --- |
| Strict validation proof types | exit 0, including the new entry tests |
| Exact-path ESLint | `--no-inline-config`, empty suppressions and zero allowed warnings; exit 0 |
| `pnpm coding:validation:contracts` | 147 Coding + 16 TS adapter + 83 catalog/controller/transport/entry + 72 host corpus + 282 full backend CodeAdapter = **600 passed**, no failures/skips |
| Required AGENTS selections | 587 Authorization + 833 Authentication + 8 API architecture = **1,428 passed**, no failures/skips, warnings as errors |
| Read-only Auditor | 16 current hashes, original script preservation, all eleven unmapped IDs, 59/50/39 case counts, unchanged failed authoring source, 14 Markdown documents/342 local links and exact three-executable-file boundary pass |
| Cleanup | no application or scenario lifecycle started; ports 3000/8080 free. Standard compiler-server shutdown succeeds after all builds finish |

The eight root checks run serially. Actual local gates use four logical .NET
processors, one MSBuild/test worker and no simultaneous heavy job. The API
architecture project builds its required host graph; this is not the full
solution command or a production web build. Releasing the compiler server
after the gates leaves about 17 GB host-available RAM; this sample is not a
peak-memory or portability proof. Original shared Quiz/browser sources are
unchanged; their retained previous qualification is not relabeled as a new run.

Four independent tests first fail on the absent entry; raw RED log
`/tmp/coding-contract-entry-red.log`, SHA-256
`151cdc2b961504834931c00cbc26eebbb0d88142206b9f2e86b1fb6e75247bea`.
The final entry controls execute all commands, fail each of eight positions
with exit 7 and stop a signalled check with exit 143. Temporary executables
exercise the actual package string under the local POSIX shell; they do not
run the expensive suites. JSON enters as `unknown` before structural checks.
The initial strict-type invocation was blocked by the sandbox's pnpm database
access before compilation; the same command passes with local tool access.
The earlier pre-commit replay also retained a PATH-only `pnpm ENOENT` attempt,
then passed all four unchanged gates with the installed Node/pnpm PATH.

- Actual six-gate wrapper: `/tmp/coding-contract-entry-gates.mjs`.
- Gate receipt: `/tmp/coding-contract-entry-gates-1DgnJ1/report.json`, SHA-256
  `02202569613b003634dc8dc2ae8aa7e4a47ac50f899a6af7d71b37db553d7ae0`.
- Independent audit: `/tmp/coding-contract-entry-audit.mjs`;
  `/tmp/coding-contract-entry-audit-bQnRiR/report.json`, SHA-256
  `8796067c97e290a7d5aa5b3f78c6aa0e173e491bfc9052c1a666645e95cf43ba`.
- Pre-commit unchanged transport replay:
  `/tmp/coding-host-transport-gates-oadvuk/report.json`, all four gates pass:
  strict types, 79 catalog/transport controls, exact lint and 63 neighbors.

The auditor additionally invokes the full-delivery preflight with ports that
would throw if acquired. It remains blocked with exactly the eleven unmapped
cases and no lifecycle calls. No passing case, manual signature, current C3
repair or complete delivery is inferred from the new contract command.

## Next executable slice

Connect exact owning source adapters for the remaining automated obligations,
preserving every full original oracle and distinct source/layer identity.
Keep `CG-MANUAL-CORE-001` as human acceptance, not another mocked automatic pass.
Then contract-test and register truthful browser smoke/full profiles and
qualify actual practice/official use of the existing transport. Preserve
startup/C3/action/reset findings and the separate final source/build/CI gates.
No older source is relabeled to this commit and no canonical status changes.
