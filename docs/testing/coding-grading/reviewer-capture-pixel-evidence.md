# Reviewer capture pixel investigation

Date: 2026-12-08. Scope: 03-B3 / CS-ADR-099.
Source: `e18943d3647debc9852a3352841f1f578895d63f` plus documentation worktree.
Disposition: `CS-HOST-REVIEWER-DARK-PAINT` is a false-positive visual
inspection, contradicted by the original captured pixels. No product repair,
SDK change, new official/practice acceptance or canonical promotion follows.

## Invariants and investigative contract

Use the original private PNGs, not replacement captures, before blaming the
product or changing an editor. Preserve the original report and capture
identities. Compare the same visible code rectangle using browser-native PNG
decoding and RGBA bytes; DOM text alone is not a painting oracle. Conversely,
an image-viewing impression alone is not proof that the stored PNG is blank.

Dependency direction remains audit -> existing local artifacts and installed
Playwright/browser APIs. No runtime, grading, backend, SDK/IDE, authentication,
dependency, dev-command, lifecycle or source-oracle change is authorized.
No image is uploaded, rewritten, recolored or copied into public evidence.
Do not infer general theme/human accessibility approval or close the separate
`CS-HOST-GRADER-DARK-CAPTURE` or initial-readiness finding.

Sequence: inspect the reported originals -> state the absent-pixel hypothesis
-> execute a measurable counterexample -> compare exact decoded regions ->
record the disposition and unchanged source/report boundaries. This is
investigation of an unverified finding, not a fabricated product RED/GREEN.

## Original evidence, not a replacement happy path

All images are from the existing `host-official-WEZbyv` directory under
`apps/web/test-results/coding-surface-refoundation/`. The measured rectangle
is `(x=397, y=319, width=423, height=133)`, covering the seven visible source
lines, excluding the gutter and review form. Long-line horizontal scrolling
remains legitimate; this is not an assertion that all source columns fit.

| Original PNG | Whole PNG SHA-256 | Code-region RGBA SHA-256 |
| --- | --- | --- |
| `standard-io-concurrent-review-conflict-pt-BR.png` | `6d1aa58e3f19f142e7f53b4960191279c9c3bc74a417136aedf030e152054e33` | `d72c61cf6af6863ada1127ab1e20a3851c0ea360faf8e455e41977704ef18bee` |
| `standard-io-stale-review-conflict-pt-BR.png` | `64f51e6d063305a6665588a2619cb2f000d8294687b4a6e957f36fdf26a0b2d4` | `d72c61cf6af6863ada1127ab1e20a3851c0ea360faf8e455e41977704ef18bee` |
| `standard-io-stale-review-recovered-pt-BR.png` | `51e9b0adf38c8a69335e885c144ea89b20d0ccb2dac377510f02b18d63a83de7` | `697205504f40a51948f397b2866c0c2376ce75672a69253d2d3396fe04fa99fc` |
| `standard-io-incorrect-ready.png` | `ab203a3cdec56efcad92e744e51eb0843fea7f61beba0f50e7babed937e6f8dd` | `697205504f40a51948f397b2866c0c2376ce75672a69253d2d3396fe04fa99fc` |

The supposed empty recovered editor and the light reference have **exactly
equal 225,036 RGBA bytes**, not merely matching foreground counts. Both
browser decoding paths (`createImageBitmap` and `HTMLImageElement.decode`
drawn into canvas) agree for all four originals. They are two API paths in
the same browser, not independent PNG-engine implementations.
Light/dark describe the surrounding host; `CodingWorkbench` explicitly uses
the same `vs-dark` Monaco theme in both, so equal editor pixels are expected.

The seven per-line counts of channels exceeding 75 are
`496, 301, 524, 1104, 654, 230, 32` in both recovered/reference regions.
The two conflict regions match each other; their first-line count is 495.
Counts supplement the byte comparison, not a universal OCR/readability metric.

The initial absent-pixel assertion executes and fails, exit 1: every line
contains foreground pixels. That falsifies the investigation's hypothesis;
it is not evidence of a product regression. The resulting exact-region and
dual-decoding assertions pass, exit 0, without changing any artifact.
The original report SHA-256 remains
`ecd765dae281dd40a90909c230a29c4ae4daaf932e4e520b6c71cef21b65fe22`.
Local audit command: `node /tmp/coding-dark-paint-originals.mjs`.

## Bounded component contrasts

The real `AssessmentGrader`/`CodingWorkbench`, installed Monaco assets and
the original standard-io starter are mounted in an isolated local fixture.
No API, account or compiler execution is involved. Two contexts exercise
light/dark styles and six observations per theme, including five reloads.
Chrome and the official driver's bundled Chromium each retain 12 complete
DOM/pixel observations: **24 total**, zero uncaught browser errors, 3,462
foreground pixels per measured region. No reproduction occurs.

Private diagnostics: `/tmp/coding-dark-paint-XOdz9d/report.json` (Chrome) and
`/tmp/coding-dark-paint-RCdZvF/report.json` (Chromium). The first experimental
fixture instead imports a Node-only random-UUID function into its browser
bundle and fails before any editor observation; `/tmp/coding-dark-paint-q5Esnc`
retains that zero-row bootstrap failure. Move synthetic definition generation
to the Node fixture before repeating. These are diagnostic fixture changes,
not product fixes or a warning-clean Next production build.

The fixture pins local AMD Monaco assets and approximates host styles;
therefore its passes cannot substitute for Next/ESM integration or human UX.
The original PNG byte comparison, rather than nonreproduction in this fixture,
is the decisive evidence against the earlier missing-glyph claim.

## Supplemental host diagnostic, intentionally canceled

An additional single-submission Next/API diagnostic was started before the
original-pixel comparison settled the suspicion. It never reached host startup,
lab preparation, authentication or a submission. After falsifying the claim,
send SIGINT only to its confirmed child `dotnet build` PID 2538335 (parent
2538281), rather than spending more resources on an unnecessary fresh host.

Private log: `/tmp/coding-dark-paint-host-2538270-ccc3c721.log`; private report:
`/tmp/coding-dark-paint-host-QLo7Dw/report.json`. The wrapper exits 1/no signal,
with zero diagnostic rows, browser errors and cleanup errors. `reset=false`
is expected because the lab was never opened and no scenario was created.
The build reports 8m19.25s, zero errors and one `MSB5021` warning explicitly
caused by cancellation, not a warning-clean completed build or a product
compiler defect. MSBuild reports terminating its compiler children. The owned
worker-control cleanup completes; both recorded processes are gone.
No user process is signaled and no scenario/database reset is performed.
Retain this canceled run as nonpassing; it is not a new official host gate.

## Current gates and handoff

The unchanged complete-rendered-source controls execute again:

```bash
node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/coding-cycle-editor-support.test.mjs
```

Result: eight passed, zero failures/skips/cancellations/todo, exit 0.
`node /tmp/coding-dark-paint-doc-audit.mjs` exits 0: exactly eight documents,
135 existing local file links, zero changed product/SDK/oracle/canonical
sources and both original report hashes unchanged. Anchors are not requalified.
`git diff --check` passes. The final
`node /tmp/coding-dark-paint-cleanup-audit.mjs` exits 0: private log/report
modes, both own processes absent, zero cleanup errors, no scenario manifest
and bind/close probes for 3000/8080 on IPv4/IPv6. The probes signal no process.
Existing 21 official/eight practice qualifications retain their prior source,
candidate and gate identities; they are not newly rerun by this investigation.

Retire this specific false-positive blocker without blaming the screenshot
encoder, compositor, Monaco, theme code or Emception. The earlier inspection
was wrong about the stored pixels; its exact viewing-path cause is unproved
and is not a product repair requirement. Continue 03-B3 with actual
groups/distinct staff and remaining access, preserving every current oracle.
Initial readiness, C3, failed editor/boot, regrade/override/gradebook and
human/build/CI obligations remain open. Whole 03/04 are not complete.
