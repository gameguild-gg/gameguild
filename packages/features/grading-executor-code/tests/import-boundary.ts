import { isBuiltin } from 'node:module';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import ts from 'typescript';

export function importViolations(source: string, file: string, packageRoot: string, allowed: ReadonlySet<string>): string[] {
  const violations: string[] = [];
  const visited = new Set<ts.Node>();
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const check = (specifier: string) => {
    if (specifier.startsWith('.')) {
      const target = relative(packageRoot, resolve(file, '..', specifier));
      if (target === '..' || target.startsWith(`..${sep}`) || isAbsolute(target)) violations.push(specifier);
    } else if (!isBuiltin(specifier) && !allowed.has(specifier)) violations.push(specifier);
  };
  const visit = (node: ts.Node): void => {
    if (visited.has(node)) return;
    visited.add(node);
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      check(node.moduleSpecifier.text);
    }
    if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
      const expression = node.moduleReference.expression;
      if (expression && ts.isStringLiteral(expression)) check(expression.text);
      else violations.push('unresolved external module');
    }
    if (ts.isImportTypeNode(node)) {
      const argument = node.argument;
      if (ts.isLiteralTypeNode(argument) && ts.isStringLiteral(argument.literal)) check(argument.literal.text);
      else violations.push('unresolved type import');
    }
    if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword
      || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
      const argument = node.arguments[0];
      if (argument && ts.isStringLiteral(argument)) check(argument.text);
      else violations.push('unresolved dynamic import');
    }
    ts.forEachChild(node, visit);
    for (const comment of ts.getJSDocCommentsAndTags(node)) visit(comment);
  };
  visit(tree);
  return violations;
}
