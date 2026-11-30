import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { importViolations } from './import-boundary';

const root = resolve(import.meta.dirname, '..');
const repo = resolve(root, '../../..');
const contractImports = new Set(['@game-guild/coding/assessment-wire', 'zod']);
const executionImports = new Set([...contractImports, '@game-guild/coding/contracts',
  '@game-guild/coding/native-function-support', 'emception', 'emception/testing', '@gameguild/emception-browser']);
const manifestSchema = z.object({
  name: z.string(), private: z.boolean().optional(),
  dependencies: z.record(z.string(), z.string()).optional(),
  exports: z.record(z.string(), z.unknown()).optional(),
});
const manifest = (file: string) => manifestSchema.parse(JSON.parse(readFileSync(file, 'utf8')));

function productionSources(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return productionSources(path);
    return /\.(?:[cm]?[jt]s|tsx)$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name) ? [path] : [];
  });
}

describe('executor ownership boundaries', () => {
  it('has an internal contract entry with declared pure dependencies', () => {
    const pkg = manifest(join(root, 'package.json'));
    expect(pkg.private).toBe(true);
    expect(Object.keys(pkg.dependencies ?? {}).sort()).toEqual([
      '@game-guild/coding', '@gameguild/emception-browser', '@playwright/test', 'emception', 'zod',
    ]);
    expect(pkg.exports).toEqual({ './contracts': './src/contracts.ts',
      './browser-launch-options': './browser-launch-options.mjs', './toolchain-binding': './toolchain-binding.mjs' });
    expect(manifest(join(repo, 'packages/features/coding/package.json')).exports).toHaveProperty('./assessment-wire');
    const runtimeFiles = ['browser.ts', 'execution-plan.ts', 'execution-budget.ts',
      'worker.mjs', 'browser-launch-options.mjs', 'toolchain-binding.mjs', 'worker-diagnostics.mjs'];
    for (const file of [...productionSources(join(root, 'src')), ...runtimeFiles.map(file => join(root, file))]) {
      expect(importViolations(readFileSync(file, 'utf8'), file, root,
        file.endsWith('/contracts.ts') ? contractImports : new Set([...executionImports, '@playwright/test'])), file).toEqual([]);
    }
  });

  it.each([
    "import { x } from '@game-guild/emception-ui';",
    "export { x } from '@game-guild/coding-surface';",
    "import type { x } from '@game-guild/grading';",
    "export * from '@game-guild/coding/src/contracts';",
    "import { x } from 'emception/dist/testing';",
    "await import('../../../infrastructure/ui-emception/src/index.ts');",
    "const x = require('../../../../apps/web/private');",
    "await import(chosenByRequest);",
    "import { x } from '/tmp/internal.ts';",
    "import product = require('@game-guild/emception-ui');",
    "type HiddenUi = import('@game-guild/emception-ui').CodingAssessmentDefinition;",
    "/** @type {import('@game-guild/emception-ui').CodingAssessmentDefinition} */ let hiddenUi;",
  ])('rejects UI, academic, private, undeclared or escaping imports: %s', (source) => {
    expect(importViolations(source, join(root, 'src/fixture.ts'), root, contractImports)).not.toEqual([]);
  });

  it('accepts public type imports, local modules and Node technical helpers', () => {
    const source = "import type { CodingAssessmentDefinition } from '@game-guild/coding/assessment-wire'; import { z } from 'zod'; export * from './contracts'; import { createHash } from 'node:crypto';";
    expect(importViolations(source, join(root, 'src/fixture.ts'), root, contractImports)).toEqual([]);
  });

  it('keeps all published Emception package dependencies independent of GameGuild', () => {
    const sdkRoot = join(repo, 'tools/emception/packages');
    let packages = 0;
    for (const entry of readdirSync(sdkRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const pkg = manifest(join(sdkRoot, entry.name, 'package.json'));
      packages++;
      for (const name of Object.keys(pkg.dependencies ?? {})) {
        expect(name).not.toMatch(/^@game-guild\//);
      }
      if (entry.name === 'toolchain') continue;
      for (const file of productionSources(join(sdkRoot, entry.name, 'src'))) {
        const imports = new Set(Object.keys(pkg.dependencies ?? {}));
        for (const allowed of ['react', 'react/jsx-runtime', '@xterm/xterm', '@monaco-editor/react']) imports.add(allowed);
        const violations = importViolations(readFileSync(file, 'utf8'), file, sdkRoot, imports);
        expect(violations.filter(specifier => specifier.startsWith('@game-guild/') || specifier.startsWith('.') || specifier.startsWith('/')), file).toEqual([]);
      }
    }
    expect(packages).toBe(7);
  });

  it('detects a reverse SDK dependency even through a relative path', () => {
    const sdkRoot = join(repo, 'tools/emception/packages');
    const file = join(sdkRoot, 'browser/src/fixture.ts');
    const source = "import type { X } from '@game-guild/coding'; export * from '../../../../../packages/features/coding/src/index';";
    expect(importViolations(source, file, sdkRoot, new Set())).toHaveLength(2);
  });
});
