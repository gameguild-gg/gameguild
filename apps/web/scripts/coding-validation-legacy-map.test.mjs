// @ts-check
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
import { CODING_VALIDATION_CASES } from './coding-validation-catalog.mts';
import { LEGACY_CODING_ASSERTIONS } from './coding-validation-legacy-map.mts';

test('every legacy runner report assertion has a catalog owner or an explicit diagnostic disposition', () => {
  const file = ts.createSourceFile('coding-cycle-browser-e2e.mjs',
    readFileSync(new URL('./coding-cycle-browser-e2e.mjs', import.meta.url), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const names = new Set();
  /** @param {import('typescript').Node} node */
  function visit(node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'record') {
      const value = node.arguments[0];
      if (value && (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value))) names.add(value.text);
      else if (value && ts.isTemplateExpression(value)) {
        names.add(value.head.text + value.templateSpans.map((span) => '${' + span.expression.getText(file) + '}' + span.literal.text).join(''));
      } else assert.fail('A legacy assertion now needs an explicit stable disposition.');
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  assert.equal(names.size, 39, 'Review every changed legacy assertion instead of silently dropping it.');
  assert.deepEqual([...names].sort(), Object.keys(LEGACY_CODING_ASSERTIONS).sort());
  const known = new Set(CODING_VALIDATION_CASES.map((entry) => entry.id));
  for (const entry of Object.values(LEGACY_CODING_ASSERTIONS)) {
    assert.ok(entry.reason.trim() && entry.tracking.trim());
    if (entry.kind === 'case') assert.ok(entry.caseIds.length > 0 && entry.caseIds.every((id) => known.has(id)));
    else assert.equal(entry.caseIds.length, 0, 'An incidental diagnostic cannot promote an academic case.');
  }
  const database = LEGACY_CODING_ASSERTIONS['DB RubricScoresPayload non-null'];
  assert.equal(database?.kind, 'diagnostic');
  assert.equal(database?.caseIds.length, 0);
});

test('unchanged-score instructor acknowledgement belongs to core review, not an unobserved override', () => {
  const core = new Set(CODING_VALIDATION_CASES.filter(entry => entry.delivery === 'coding-completion').map(entry => entry.id));
  for (const disposition of Object.values(LEGACY_CODING_ASSERTIONS)) {
    if (disposition.kind === 'case') assert.ok(disposition.caseIds.every(id => core.has(id)),
      'A historical required assertion must retain current core coverage, not depend on an unexecuted advanced case.');
  }
  for (const name of ['rubric total = maxScore (100)', 'canonical queue has no remaining staff review',
    'submit grade \u2192 needs-grading drops to 0', 'grade mutation acknowledged with canonical queue']) {
    assert.deepEqual(LEGACY_CODING_ASSERTIONS[name]?.caseIds,
      ['UX05-C-standard-io-frozen-review', 'UX05-C-function-frozen-review']);
  }
  assert.equal(CODING_VALIDATION_CASES.filter(entry => entry.id.endsWith('-OVERRIDE-001') && entry.delivery === 'shared-grading').length, 2);
});
