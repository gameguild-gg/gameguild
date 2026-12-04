import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const webSource = resolve(process.cwd(), "src");
const directory = resolve(webSource, "lib/grading-scenarios");

const genericSources = [
  resolve(directory, "contracts.ts"),
  resolve(directory, "service.server.ts"),
  resolve(directory, "actions.ts"),
  resolve(
    webSource,
    "components/learning/grading-validation/grading-scenario-lab.tsx",
  ),
];

describe("grading scenario architecture", () => {
  it("keeps assessment-type dependencies behind registered adapters", () => {
    for (const sourcePath of genericSources) {
      const source = readFileSync(sourcePath, "utf8");
      expect(source).not.toMatch(
        /quiz-grading-scenario|grading-adapter-(?:quiz|code)|grading-executor-code|@game-guild\/(?:quiz|coding)|adapters\/(?:quiz|code)/,
      );
    }

    const registry = readFileSync(
      resolve(directory, "registry.server.ts"),
      "utf8",
    );
    const quizAdapter = readFileSync(
      resolve(directory, "adapters/quiz/adapter.server.ts"),
      "utf8",
    );
    expect(registry).toContain("./adapters/quiz/adapter.server");
    expect(quizAdapter).toContain("./operations.server.mjs");
    expect(quizAdapter).not.toContain("scripts/quiz-grading-scenario");
    expect(registry).toContain("./adapters/code/adapter.server");
    for (const sourcePath of sourceFiles(resolve(directory, 'adapters/code'))) {
      expect(readFileSync(sourcePath, 'utf8')).not.toMatch(/(?:from\s+|import\s*\()\s*["'][^"']*(?:adapters\/quiz|\.\.\/quiz)/);
    }
  });

  it("keeps application source independent from scripts and e2e", () => {
    for (const sourcePath of sourceFiles(webSource)) {
      const source = readFileSync(sourcePath, "utf8");
      expect(source).not.toMatch(
        /(?:from\s+|import\s*\()\s*["'][^"']*(?:scripts\/|e2e\/)/,
      );
    }
  });

  it('keeps the official core on the shared web lifecycle instead of a second seeder', () => {
    const proof = readFileSync(resolve(process.cwd(), 'scripts/coding-learner-browser-proof.mts'), 'utf8');
    const core = proof.slice(proof.indexOf('export async function runCoreCodingProof('));
    expect(core).toContain('await lab.prepare()');
    expect(core).toContain('await lab.reset()');
    expect(core).not.toMatch(/request\([^\n]*['"]\/v1\/courses['"],\s*['"]POST/);
    expect(core).not.toContain("'/api/learning/enrollments', 'POST'");
    expect(proof).toContain("../src/lib/grading-scenarios/adapters/code/fixtures.mjs");
  });
});

function sourceFiles(root: string): string[] {
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(root, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    if (/\.(?:test|spec)\.(?:ts|tsx|js|jsx|mjs)$/.test(entry.name)) return [];
    return /\.(?:ts|tsx|js|jsx|mjs)$/.test(entry.name) ? [path] : [];
  });
}
