import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

// The VS Code service overrides of `monaco-vscode-api` ship VS Code stylesheets as assets with
// no ECMAScript exports. Turbopack, the bundler behind `pnpm run dev:fast`, cannot place such an
// asset in the client graph, so importing them failed the Learning code-editor route and took
// the whole local stack down (#1261). The Code Studio runs on `monaco-editor` alone
// (`apps/web/src/components/block-content-editor/extras/code-studio/monaco-runtime.ts`).
// The package came back once through a dependency bump after it had been removed (PR #1389),
// so its absence is asserted here instead of being remembered.

const executeFile = promisify(execFile);
const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
// Assembled here so that this file is not itself a hit of the search below.
const family = ["@codinggame", "monaco-vscode-"].join("/");
// Plans and notes may mention the package; code and dependency manifests may not.
const searchable = [".", ":!docs", ":!*.md", ":!pnpm-lock.yaml"];

async function grepTracked(needle, paths = searchable) {
  try {
    const { stdout } = await executeFile(
      "git",
      ["grep", "-l", "-F", needle, "--", ...paths],
      { cwd: repositoryRoot, maxBuffer: 16 * 1024 * 1024 },
    );
    return stdout.split(/\r?\n/).filter(Boolean);
  } catch (error) {
    // git grep exits with 1 when nothing matches; any other failure is a broken search.
    if (error.code === 1) return [];
    throw error;
  }
}

test("no tracked source or manifest names a VS Code service override", async () => {
  // Control: the same search does see a string that is known to be in the tree.
  assert.deepEqual(
    await grepTracked("@game-guild/client", ["apps/web/package.json"]),
    ["apps/web/package.json"],
    "the tracked-file search must be able to find a string that is known to exist",
  );

  assert.deepEqual(
    await grepTracked(family),
    [],
    "A VS Code service override is back in the tree. Turbopack cannot bundle its CSS assets " +
      "and `pnpm run dev:fast` fails the Learning code-editor route again (#1261); the Code " +
      "Studio runs on `monaco-editor` through `monaco-runtime.ts`.",
  );
});

test("the lockfile resolves no VS Code service override", async () => {
  const lockfile = await readFile(join(repositoryRoot, "pnpm-lock.yaml"), "utf8");

  assert.equal(
    lockfile.includes(family),
    false,
    "A VS Code service override is being installed again, directly or through another package. " +
      "Turbopack cannot bundle its CSS assets and `pnpm run dev:fast` fails the Learning " +
      "code-editor route again (#1261).",
  );
});
