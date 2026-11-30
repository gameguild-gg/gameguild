import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import test from 'node:test';
import ts from 'typescript';
import { z } from 'zod';
import { referencedImports } from './import-boundary.ts';

const repo = resolve(import.meta.dirname, '../../../..');
const web = join(repo, 'apps/web');
const helperConsumers = [
  ['coding-cycle-toolchain-support.mjs', 'toolchain-binding'],
  ['coding-cycle-toolchain-support.test.mjs', 'toolchain-binding'],
  ['coding-learner-browser-proof.mts', 'toolchain-binding'],
  ...['authoring', 'program', 'workbench', 'exercise-validation', 'graphics']
    .map(name => [`coding-surface-${name}-e2e.mjs`, 'browser-launch-options']),
] as const;
const source = (file: string) => readFileSync(file, 'utf8');
const references = (value: string) => referencedImports(value, 'consumer.ts');

function noExecutorInBrowser(value: string): void {
  for (const specifier of references(value)) {
    assert.doesNotMatch(specifier, /(?:^|\/)(?:grading-executor-code|emception\/grading)(?:\/|$)/,
      `Private executor in browser source: ${specifier}`);
  }
}

function productionFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) return productionFiles(file);
    return /\.[cm]?[jt]sx?$/.test(entry.name) && !/\.(test|spec)\./.test(entry.name) ? [file] : [];
  });
}

function variable(text: string, name: string): ts.Expression {
  const tree = ts.createSourceFile('consumer.mjs', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  let found: ts.Expression | undefined;
  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name) found = node.initializer;
    ts.forEachChild(node, visit);
  };
  visit(tree);
  assert.ok(found, `Missing consumer declaration: ${name}`);
  return found;
}

function absoluteRepoPath(expression: ts.Expression, expected: string): void {
  assert.ok(ts.isCallExpression(expression) && ts.isIdentifier(expression.expression));
  assert.equal(expression.expression.text, 'resolve');
  assert.equal(expression.arguments.length, 2);
  const [root, relative] = expression.arguments;
  assert.ok(root && ts.isIdentifier(root));
  assert.equal(root.text, 'REPO_ROOT');
  assert.ok(relative && ts.isStringLiteral(relative));
  assert.equal(relative.text, expected);
}

function workerConfiguration(text: string): void {
  const env = variable(text, 'apiEnv');
  assert.ok(ts.isArrayLiteralExpression(env));
  for (const [setting, path] of [
    ['ScriptPath', 'packages/features/grading-executor-code/dist/node/worker.mjs'],
    ['RuntimeDirectory', 'packages/features/grading-executor-code/dist/runtime'],
    ['CdnDirectory', 'apps/web/public/emception'],
  ] as const) {
    const item: ts.Expression | undefined = env.elements.find(element => ts.isTemplateExpression(element)
      && element.head.text === `CodeGradingWorker__${setting}=`);
    assert.ok(item && ts.isTemplateExpression(item));
    assert.equal(item.templateSpans.length, 1);
    const span: ts.TemplateSpan | undefined = item.templateSpans[0];
    assert.ok(span);
    assert.equal(span.literal.text, '');
    absoluteRepoPath(span.expression, path);
  }
}

for (const [file, subpath] of helperConsumers) {
  test(`EMC-CONSUMER-IMPORT: ${file} uses the public ${subpath} helper`, () => {
    assert.ok(file && subpath);
    const imports = references(source(join(web, 'scripts', file)));
    assert.ok(imports.includes(`@game-guild/grading-executor-code/${subpath}`));
    assert.ok(imports.every(specifier => !specifier.includes('/emception/grading/')));
  });
}

test('EMC-CONSUMER-DEPENDENCY: harness declares a development-only workspace dependency', () => {
  const manifest = z.object({
    dependencies: z.record(z.string(), z.string()), devDependencies: z.record(z.string(), z.string()),
  }).parse(JSON.parse(source(join(web, 'package.json'))));
  assert.equal(manifest.devDependencies['@game-guild/grading-executor-code'], 'workspace:*');
  assert.equal(manifest.dependencies['@game-guild/grading-executor-code'], undefined);
  const require = createRequire(join(web, 'package.json'));
  assert.equal(require.resolve('@game-guild/grading-executor-code/toolchain-binding'),
    join(repo, 'packages/features/grading-executor-code/toolchain-binding.mjs'));
});

test('EMC-CONSUMER-BUILD: the real runner builds the owned package, not the old source-alias bundle', () => {
  const build = variable(source(join(web, 'scripts/coding-cycle-browser-e2e.mjs')), 'gradingBuild');
  assert.ok(ts.isCallExpression(build));
  assert.ok(ts.isIdentifier(build.expression));
  assert.equal(build.expression.text, 'spawnSync');
  const args = build.arguments[1];
  assert.ok(args && ts.isArrayLiteralExpression(args));
  assert.deepEqual(args.elements.map(item => ts.isStringLiteral(item) ? item.text : null), ['build.mjs']);
  const options = build.arguments[2];
  assert.ok(options && ts.isObjectLiteralExpression(options));
  const cwd = options.properties.find(item => ts.isPropertyAssignment(item)
    && ts.isIdentifier(item.name) && item.name.text === 'cwd');
  assert.ok(cwd && ts.isPropertyAssignment(cwd));
  absoluteRepoPath(cwd.initializer, 'packages/features/grading-executor-code');
});

test('EMC-CONSUMER-LAUNCH: actual API settings select the compiled worker and private runtime', () => {
  workerConfiguration(source(join(web, 'scripts/coding-cycle-browser-e2e.mjs')));
});

test('EMC-CONSUMER-LAUNCH-NEGATIVE: retained worker paths cannot satisfy the cutover oracle', () => {
  assert.throws(() => workerConfiguration('const apiEnv = [`CodeGradingWorker__ScriptPath=${resolve(REPO_ROOT, "tools/emception/grading/worker.mjs")}`];'));
});

test('EMC-CONSUMER-BROWSER: no app, coding-surface or retained UI source imports the private executor', () => {
  let count = 0;
  for (const directory of ['apps/web/src', 'packages/features/coding-surface/src', 'packages/infrastructure/ui-emception/src']) {
    for (const file of productionFiles(join(repo, directory))) {
      assert.doesNotThrow(() => noExecutorInBrowser(source(file)), file);
      count++;
    }
  }
  assert.ok(count > 100);
});

for (const statement of [
  'import { x } from "@game-guild/grading-executor-code/toolchain-binding";',
  'export * from "@game-guild/grading-executor-code/contracts";',
  'await import("../../../tools/emception/grading/worker.mjs");',
  'const x = require("../../../packages/features/grading-executor-code/worker.mjs");',
  'type X = import("@game-guild/grading-executor-code/contracts").X;',
  '/** @type {import("@game-guild/grading-executor-code/contracts").X} */ let x;',
]) {
  test(`EMC-CONSUMER-BROWSER-NEGATIVE: rejects ${statement}`, () => {
    assert.throws(() => noExecutorInBrowser(statement));
  });
}
