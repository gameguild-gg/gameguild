import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

// `@codingame/monaco-vscode-api` and its service overrides ship VS Code stylesheets as assets
// with no ECMAScript exports. Turbopack, the bundler behind `pnpm run dev:fast`, cannot place
// such an asset in the client graph, so importing them failed the Learning code-editor route and
// took the whole local stack down (#1261). The Code Studio runs on `monaco-editor` alone
// (`apps/web/src/components/block-content-editor/extras/code-studio/monaco-runtime.ts`).
// The package came back once through a dependency bump after it had been removed (PR #1389),
// so its absence is asserted here instead of being remembered.

const executeFile = promisify(execFile);
const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
// The prefix every package of that family carries, whichever scope publishes it.
const family = "monaco-vscode-";
// Where the web app imports from, minus the notes that may legitimately mention the packages.
const searchable = [
  "apps/web",
  "packages",
  "tools/emception/packages",
  ":(exclude)*.md",
  ":(exclude)*.mdx",
  ":(exclude)*.txt",
];

// Variables that would point the fixture's commands at the caller's repository instead of the
// fixture (a commit hook, for one, exports GIT_INDEX_FILE).
const redirected = /^GIT_(DIR|COMMON_DIR|WORK_TREE|INDEX_FILE|OBJECT_DIRECTORY)$/;
const fixtureEnv = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !redirected.test(name)),
);

async function runGit(root, args, env = process.env) {
  try {
    const { stdout } = await executeFile("git", args, { cwd: root, env, maxBuffer: 16 * 1024 * 1024 });
    return stdout.split(/\r?\n/).filter(Boolean);
  } catch (error) {
    // git grep exits with 1 when nothing matches; anything it complains about is a broken search.
    if (args[0] === "grep" && error.code === 1 && !(error.stderr || "").trim()) return [];
    throw error;
  }
}

const search = (root, env = process.env) =>
  runGit(root, ["grep", "-l", "-F", family, "--", ...searchable], env);

test("the search finds the family where it is imported, and not in a note", async () => {
  // A throwaway repository keeps the search honest on every run: an import is found and named,
  // notes are not hits, and a tree without the import stays empty.
  const fixture = await mkdtemp(join(tmpdir(), "code-studio-guard-"));
  try {
    await Promise.all(
      ["apps/web/src", "packages/ui/src", "docs"].map((path) => mkdir(join(fixture, path), { recursive: true })),
    );
    await Promise.all([
      writeFile(
        join(fixture, "apps/web/package.json"),
        '{ "dependencies": { "monaco-editor": "^0.57.0" } }\n',
      ),
      writeFile(join(fixture, "apps/web/README.md"), `plan that may mention ${family}api\n`),
      writeFile(join(fixture, "packages/ui/NOTES.mdx"), `# note mentioning ${family}api\n`),
      writeFile(join(fixture, "packages/ui/THIRD-PARTY.txt"), `${family}api\n`),
      writeFile(join(fixture, "docs/plan.md"), `plan that may mention ${family}api\n`),
    ]);
    await runGit(fixture, ["init", "-q"], fixtureEnv);
    await runGit(fixture, ["add", "-A"], fixtureEnv);
    assert.deepEqual(
      await search(fixture, fixtureEnv),
      [],
      "a tree that only mentions the family in notes is clean",
    );

    await writeFile(
      join(fixture, "apps/web/src/legacy.ts"),
      `import { initialize } from "${family}files-service-override";\n`,
    );
    await runGit(fixture, ["add", "-A"], fixtureEnv);
    assert.deepEqual(
      await search(fixture, fixtureEnv),
      ["apps/web/src/legacy.ts"],
      "an import of the family must be found, and named",
    );
  } finally {
    await rm(fixture, { recursive: true, force: true });
  }
});

test("no tracked source or manifest names a VS Code API package", async () => {
  assert.deepEqual(
    await search(repositoryRoot),
    [],
    "A VS Code API package is back in the tree. Turbopack cannot bundle its CSS assets and " +
      "`pnpm run dev:fast` fails the Learning code-editor route again (#1261); the Code Studio " +
      "runs on `monaco-editor` through `monaco-runtime.ts`.",
  );
});

test("the lockfile resolves no VS Code API package", async () => {
  const lockfile = await readFile(join(repositoryRoot, "pnpm-lock.yaml"), "utf8");
  assert.match(lockfile, /^lockfileVersion:/m, "pnpm-lock.yaml was not read as a lockfile");

  assert.equal(
    lockfile.includes(family),
    false,
    "A VS Code API package is being installed again, directly or through another package. " +
      "Turbopack cannot bundle its CSS assets and `pnpm run dev:fast` fails the Learning " +
      "code-editor route again (#1261).",
  );
});
