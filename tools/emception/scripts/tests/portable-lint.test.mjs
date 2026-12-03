import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import test from 'node:test';
import { ESLint } from 'eslint';

const root = resolve(import.meta.dirname, '../..');
const lint = new ESLint({ cwd: root, allowInlineConfig: false });
const baseline = JSON.parse(await readFile(new URL('./fixtures/portable-lint-rules.json', import.meta.url), 'utf8'));

test('Portable lint retains every enabled general rule and option from the inherited preset', async () => {
  for (const [file, rules] of Object.entries(baseline)) {
    const config = await lint.calculateConfigForFile(resolve(root, file));
    for (const [name, expected] of Object.entries(rules)) {
      assert.deepEqual(config.rules[name], expected, `${file}: ${name} was weakened or changed`);
    }
  }
});

test('Independent SDK lint has no framework plugin or product configuration dependency', async () => {
  const config = await lint.calculateConfigForFile(resolve(root, 'packages/react/src/index.tsx'));
  assert.ok(!Object.hasOwn(config.plugins, '@next/next'));
  assert.ok(!Object.keys(config.rules).some(name => name.startsWith('@next/')));
  const source = await readFile(resolve(root, 'eslint.config.mjs'), 'utf8');
  assert.doesNotMatch(source, /eslint-config-next|@game-guild\/|packages\/tooling/);
});

const negatives = [
  ['explicit types', 'export function unsafe(value: any) { return value; }', '@typescript-eslint/no-explicit-any'],
  ['current callbacks', 'import {useEffect} from "react"; export function Probe({value}: {value: string}) { useEffect(() => { console.log(value); }, []); return null; }', 'react-hooks/exhaustive-deps'],
  ['effect state', 'import {useEffect,useState} from "react"; export function Probe() { const [value,setValue] = useState(0); useEffect(() => {setValue(1);}, []); return <div>{value}</div>; }', 'react-hooks/set-state-in-effect'],
  ['render refs', 'import {useRef} from "react"; export function Probe() { const ref = useRef(0); return <div>{ref.current}</div>; }', 'react-hooks/refs'],
  ['image alternatives', 'export function Preview() { return <img src="data:image/png;base64,AA==" />; }', 'jsx-a11y/alt-text'],
];
for (const [name, source, rule] of negatives) {
  test(`Portable lint rejects ${name}`, async () => {
    const [result] = await lint.lintText(source, { filePath: resolve(root, 'packages/ide/src/lint-fixture.tsx') });
    assert.ok(result.messages.some(message => message.ruleId === rule), `Missing ${rule}`);
  });
}

test('Portable image preview keeps native data/blob URLs without a Next image optimizer', async () => {
  const [result] = await lint.lintText('export function Preview({url}: {url: string}) { return <img src={url} alt="Workspace image" />; }',
    { filePath: resolve(root, 'packages/ide/src/lint-fixture.tsx') });
  assert.deepEqual(result.messages, []);
});
