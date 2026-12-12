import { readdirSync, readFileSync } from "node:fs";
import { basename, join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Base UI 1.9 does not emit `data-state` on any component, so Radix-era
 * selectors like `data-[state=checked]:`, `has-[[data-state=open]]:` or
 * `group-data-[state=open]/x:` never match anything and their styles silently
 * never apply. Style component states with the attributes Base UI emits
 * instead: `data-checked` (radio/checkbox), `data-open`/`data-panel-open`
 * (collapsible), `data-popup-open` (menu/popup triggers), and `data-active`
 * (tabs). This guard fails the build on any new `data-state` selector so a
 * regression shows up here, not in the UI.
 */

const srcRoot = join(process.cwd(), "src");

/** The guard's own file name, so it never scans itself. */
const guardFileName = "base-ui-state-selectors.test.ts";

/**
 * Only for components that render their own `data-state` attribute on the DOM
 * (their own convention, not a Base UI selector). Currently empty.
 */
const allowList = new Set<string>([]);

const OFFENDING = /data-\[state=|data-state=|has-\[\[data-state=/;

function isTestFile(path: string): boolean {
  return (
    basename(path).includes(".test.") ||
    path.split(sep).includes("__tests__") ||
    basename(path) === guardFileName
  );
}

function isSourceFile(path: string): boolean {
  return /\.(ts|tsx)$/.test(basename(path)) && !isTestFile(path);
}

function walk(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const entryPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__tests__") continue;
      walk(entryPath, files);
    } else if (isSourceFile(entryPath)) {
      files.push(entryPath);
    }
  }
  return files;
}

function findOffenders(): string[] {
  const offenders: string[] = [];
  for (const filePath of walk(srcRoot)) {
    const relativePath = relative(srcRoot, filePath).split(sep).join("/");
    if (allowList.has(relativePath)) continue;
    const lines = readFileSync(filePath, "utf8").split("\n");
    for (const [index, line] of lines.entries()) {
      if (OFFENDING.test(line)) {
        offenders.push(`${relativePath}:${index + 1}: ${line.trim()}`);
      }
    }
  }
  return offenders;
}

describe("base-ui-state selector guard", () => {
  it("finds no Radix-era data-state selectors in apps/web/src", () => {
    const offenders = findOffenders();
    expect(
      offenders,
      [
        "Base UI does not emit `data-state`, so these selectors never match.",
        "Style the state with the attributes Base UI emits instead:",
        "`data-checked` (radio/checkbox), `data-open`/`data-panel-open`",
        "(collapsible), `data-popup-open` (menu/popup triggers), and",
        "`data-active` (tabs). If a component here renders its own",
        "`data-state` attribute on purpose, add it to the allow-list.",
      ].join("\n"),
    ).toEqual([]);
  });

  it("flags a Radix-era selector and ignores innocent lines", () => {
    expect(
      OFFENDING.test('className="has-[[data-state=checked]]:border-primary"'),
    ).toBe(true);
    expect(OFFENDING.test("group-data-[state=open]/collapsible:rotate-90")).toBe(
      true,
    );
    expect(
      OFFENDING.test("className=\"has-data-checked:border-primary\""),
    ).toBe(false);
    expect(
      OFFENDING.test("group-data-panel-open/collapsible:rotate-90"),
    ).toBe(false);
    expect(
      OFFENDING.test(`renderState({ 'data-state': 'indeterminate' })`),
    ).toBe(false);
    expect(OFFENDING.test("const state = 'checked';")).toBe(false);
  });
});
