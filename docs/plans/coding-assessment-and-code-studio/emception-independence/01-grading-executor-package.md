# Grading executor package and consumers

Status: CODE-EMC-01 passed. EMC01-A/B/C are qualified: strict package checks,
all 12 frozen native controls after removal, real C# backend invocation,
migration/CI/SDK regressions and documentation audit pass. The earlier external
Authentication failure was corrected separately in `bfdb5c5115`. This is
extraction acceptance, not completion of the remaining SDK repairs or A3.
Gate: `CODE-EMC-01`. Requires `CODE-EMC-00`.
Inherit the [checkpoint invariants](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md).

Current evidence and the accepted sequencing decision (CS-ADR-055) are in the
[shared state](../03-coding-surface/IMPLEMENTATION-STATE.md). The worker is
implemented in the new package; owned launcher/helper and CI paths are migrated
under EMC01-B. EMC01-C removes only the superseded implementation and its
test-only baseline selector; historical artifacts and copied lock identities
are preserved. Existing deployment-owned API settings
remain required; no defaults or old-path fallback were introduced.

The user authorized advancing only the EMC02-B consumer accounting repair into
EMC01-A: use existing public `onProgramStart`, not `onPhase('run')`, to start
the unchanged program allowance. The same 120-second preparation guard includes
WASM preparation. Missing, premature and duplicate start signals fail closed.
No SDK/IDE edit or higher fixture allowance is part of this correction.

## Atomic sequence

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| `EMC01-A` | package the existing authoritative worker without changing verdicts | declared public dependencies, typed execution ports, separate Node/browser entries and owned build outputs | previously passing correct/wrong/compile/link/error/receipt/budget cases retain outcomes; known failures stay separate and red | `packages/features/grading-executor-code`, pure coding exports and moved worker tests/bindings | G-EMC-CONTRACT plus G-EMC-EXTRACTION |
| `EMC01-B` | make UI and application consumers use the new ownership | UI public-input adapters, backend launch configuration, harness import paths and CI classification | UI exports behave as before; API invokes packaged worker; unknown/missing historical assets fail closed; no private worker bundle reaches learner | `ui-emception` integration, backend CodeAdapter/configuration, owned web scripts and build/CI paths | G-EMC-CONSUMERS plus G-EMC-API and G-EMC-CI |
| `EMC01-C` | remove product integration from the Emception tree after cutover | inventory of migrated executable paths and retained artifact identities | no live reference resolves to the removed grading directory; preserved historical fixtures and generic SDK tests still pass | remove superseded worker sources/build entries only after all consumers are migrated; update ownership docs | G-EMC-EXTRACTION plus G-EMC-MIGRATION, G-EMC-SDK and G-EMC-DOC |

## Extraction requirements

This gate proves structural independence and nonregression, not completion of
the following SDK repairs. Use the extraction case list frozen in EMC00 and
retain all known failing repair controls without skips or inverted expectations.
Only EMC02/03 can close those controls and authorize resuming UX05-A3.

Move worker/browser entry points, execution-budget guards, diagnostics,
browser launch support, toolchain bindings and their tests into the package.
Give it explicit dependencies and reproducible build/test scripts. Its build
must not run the entire IDE/toolchain release or depend on the web application.
The server process remains an internal execution boundary, not a human CLI or
an independently deployed service introduced by this checkpoint.

Replace the imports from `ui-emception/src/assessment/{plan,presets,types}`
and direct `coding/src` paths with reviewed public domain/SDK contracts. Move
only product mapping into owned pure modules. Keep `emception/testing` and its
generic harness upstream. Do not copy the SDK build pipeline to avoid an API gap.

`ui-emception` may adapt its assessment composition to public coding contracts
where needed. Preserve the standalone IDE, current UI exports, file/terminal/
canvas behavior and unrelated consumers. Neither UI package imports the server
executor; the executor does not import React, UI components or app internals.

## Artifacts and integration

The new package owns its current browser bundle and worker build output.
Emception owns immutable toolchain artifacts. Preserve deployment-owned absolute
path validation, bounded input/output, credential-free process environment,
request/manifest verification and child/browser teardown.

Inventory and preserve every issued adapter/toolchain combination, including
retained runtime bundles and lock files. A path move must not relabel an old
bundle as newly built or rebind a published identity. Missing historical assets
remain explicit failures; the current runtime is not a fallback.

Update real consumers in the same completed extraction: API configuration,
`coding-cycle-*` scripts, learner/native/graphics proof imports, CI worker build,
artifact packaging and applicable change classification tests. Read installed
Turborepo docs before changing tasks. A worker-only change triggers owned grading
checks; a real SDK/recipe change retains Emception's source-provenance checks.
No classifier exemption may conceal SDK changes in a mixed commit.

Delete the obsolete `tools/emception/grading` implementation only after this
inventory is exhausted and the new package is executable through the backend.
Historical documents may retain old paths when explicitly labeled historical.
No deletion of published runtime artifacts, migrations or frozen support follows.
