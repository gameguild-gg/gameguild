/**
 * @file Verify exact-source Toolchain delivery and mandatory hosted Web gates.
 * Configuration checks never start a product or database.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const pr = (await readFile(new URL('../../../.github/workflows/pr-verify.yml', import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
const emception = (await readFile(new URL('../../../.github/workflows/emception.yml', import.meta.url), 'utf8')).replaceAll('\r\n', '\n');

function job(source, name) {
  const marker = '\n  ' + name + ':\n';
  const start = source.indexOf(marker);
  assert.ok(start >= 0, 'Missing job: ' + name);
  const remaining = source.slice(start + marker.length);
  const next = remaining.search(/^ {2}[a-z][a-z-]*:\n/m);
  return next < 0 ? remaining : remaining.slice(0, next);
}

function step(source, name) {
  const marker = '      - name: ' + name + '\n';
  const start = source.indexOf(marker);
  assert.ok(start >= 0, 'Missing step: ' + name);
  const next = source.indexOf('\n      - ', start + marker.length);
  return next < 0 ? source.slice(start) : source.slice(start, next);
}

function assertExecutorCommands(source, required) {
  assert.match(source, /^ {8}run: \|$/m);
  const commands = source.split('\n').filter(line => /^ {10}\S/.test(line)).map(line => line.trim());
  let previous = -1;
  for (const command of required) {
    const position = commands.indexOf(command);
    assert.ok(position > previous, `Missing or out-of-order executor command: ${command}`);
    previous = position;
  }
  assert.doesNotMatch(source, /tools\/emception\/grading|toolchain (build|release)|build:emception|emception-ide|continue-on-error:|allow-failure| {8}if:|--no-sandbox/);
}

function pullRequestBranches(source) {
  const marker = '\n  pull_request:\n';
  const start = source.indexOf(marker);
  assert.ok(start >= 0, 'Missing pull_request trigger');
  const remaining = source.slice(start + marker.length);
  const next = remaining.search(/^(?: {2}\S|\S)/m);
  const event = next < 0 ? remaining : remaining.slice(0, next);
  const branches = event.match(/^ {4}branches:([^\n]*)/m);
  assert.ok(branches, 'The pull_request trigger must declare its branch targets');
  const inline = branches[1].trim();
  if (inline) {
    assert.ok(inline.startsWith('[') && inline.endsWith(']'), 'Expected a branch sequence');
    return inline.slice(1, -1).split(',').map((value) => value.trim().replace(/^['"]|['"]$/g, '')).sort();
  }
  const tail = event.slice(branches.index + branches[0].length);
  const end = tail.search(/^ {4}\S/m);
  const list = end < 0 ? tail : tail.slice(0, end);
  return [...list.matchAll(/^ {6}- (.+)$/gm)]
    .map((match) => match[1].trim().replace(/^['"]|['"]$/g, '')).sort();
}

const web = job(pr, 'web');
const coding = job(pr, 'coding');
const producer = job(emception, 'build-test-package');
const policy = job(pr, 'repository-policy');
const acquire = step(web, 'Acquire verified Toolchain release for Web');
const codingAcquire = step(coding, 'Acquire verified Toolchain release for coding');

test('both coding CI consumers execute the complete current automatic profile', () => {
  for (const [source, name] of [[coding, 'Run coding assessment browser cycle'],
    [producer, 'Run instructor and learner coding assessment cycle']]) {
    const cycle = step(source, name);
    assert.match(cycle, /^ {8}run: pnpm coding:validation:full$/m);
    assert.match(cycle, /UseSharedCompilation: "false"/);
    assert.match(cycle, /DOTNET_PROCESSOR_COUNT: "2"/);
    assert.doesNotMatch(cycle, /continue-on-error:|allow-failure| {8}if:|\|\| true/);
    const controls = step(source, 'Verify current coding cycle contracts');
    for (const suite of ['coding-cycle-toolchain-support', 'coding-cycle-editor-support', 'coding-cycle-web-runtime']) {
      assert.ok(controls.includes(`apps/web/scripts/${suite}.test.mjs`));
    }
    assert.ok(source.indexOf('Verify current coding cycle contracts') < source.indexOf(name));
    assert.match(step(source, 'Install Chrome for the official coding worker'), /playwright install --with-deps chrome/);
    const restore = step(source, 'Restore coding host and parity projects');
    assert.ok(restore.includes('dotnet restore apps/api/Source/GameGuild.API/GameGuild.API.csproj --disable-parallel'));
    assert.ok(restore.includes('dotnet restore apps/api/tests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests.csproj --disable-parallel'));
    assert.doesNotMatch(restore, /continue-on-error:| {8}if:|\|\| true/);
    assert.ok(source.indexOf('Restore coding host and parity projects') < source.indexOf(name));
    assert.match(step(source, 'Prepare disposable coding test environment'), /run: node scripts\/ci\/prepare-coding-test-environment[.]mjs/);
    assert.ok(source.indexOf('Prepare disposable coding test environment') < source.indexOf(name));
    assert.ok(step(source, 'Pull pinned coding-cycle PostgreSQL image').includes('docker tag "$GAMEGUILD_TEST_POSTGRES_17_IMAGE" postgres:17-alpine'));
  }
  assert.ok(producer.includes('uses: ./.github/actions/setup-dotnet'));
});

test('the existing web cycle recipe cannot re-enter the obsolete IDE driver', async () => {
  const webPackage = JSON.parse(await readFile(new URL('../../../apps/web/package.json', import.meta.url), 'utf8'));
  assert.match(webPackage.scripts['test:browser:coding-cycle'], /&& pnpm --workspace-root coding:validation:full$/);
  for (const suite of ['coding-cycle-toolchain-support', 'coding-cycle-editor-support', 'coding-cycle-web-runtime']) {
    assert.ok(webPackage.scripts['test:browser:coding-cycle'].includes(`${suite}.test.mjs`));
  }
  assert.doesNotMatch(webPackage.scripts['test:browser:coding-cycle'], /node scripts\/coding-cycle-browser-e2e[.]mjs|\|\| true/);
});

test('coding profiles publish only normalized reports, not private source logs or scenarios', () => {
  for (const source of [coding, producer]) {
    const upload = step(source, 'Upload coding assessment evidence');
    assert.match(upload, /if: always\(\)/);
    assert.ok(upload.includes('apps/web/test-results/coding-grading-validation/profile-*/report.json'));
    assert.ok(upload.includes('apps/web/test-results/coding-grading-validation/profile-*/candidate-*/report.json'));
    assert.ok(upload.includes('apps/web/test-results/coding-grading-validation/profile-*/candidate-*/report.md'));
    assert.doesNotMatch(upload, /coding-cycle\n|coding-surface-refoundation|coding-grading-scenarios|\/logs\b|\/manifest[.]json/);
  }
});

const clientGateName = 'Test client credentials, MFA, auth factory, transport and generator contracts';
const clientSuites = [
  'tests/auth/errors.test.ts',
  'tests/auth/providers/credentials.test.ts',
  'tests/next/mfa-enrollment-action.test.ts',
  'tests/next/signup-captcha-forwarding.test.ts',
  'tests/next/auth.test.ts',
  'tests/next/actions-extended.test.ts',
  'tests/gaps/final-gaps.test.ts',
  'tests/react/use-auth-mfa.test.tsx',
  'tests/react/query-hooks-extended.test.ts',
  'tests/generator',
  'tests/transport',
];

function assertClientContractGate(source) {
  const client = step(source, clientGateName);
  const command = client.match(/^ {8}run: ([^\n]+)$/m);
  assert.ok(command, 'The client gate must retain an explicit run command');
  assert.deepEqual(command[1].trim().split(/\s+/), [
    'pnpm', '--filter', '@game-guild/client', 'exec', 'vitest', 'run',
    ...clientSuites, '--maxWorkers=1',
  ], 'The client gate must retain all required suites and the single-worker limit');
  assert.doesNotMatch(client, /continue-on-error:|allow-failure| {8}if:/);
}

test('every pull-request consumer branch can start the required Toolchain producer', () => {
  const consumerTargets = pullRequestBranches(pr);
  const producerTargets = pullRequestBranches(emception);
  assert.deepEqual(producerTargets, consumerTargets);
  assert.ok(producerTargets.includes('feature/**'), 'Stacked feature PRs require their own exact-source producer');
});

test('Web acquires a producer release independently of an optional build cache', () => {
  assert.match(acquire, /id: emception-web-release/);
  assert.ok(acquire.includes('run: SOURCE_TREE_SHA="$(git rev-parse \'HEAD^{tree}\')" python3 scripts/ci/acquire-emception-release.py --wait-seconds 19800'));
  assert.doesNotMatch(acquire, / {8}if:|cache-hit|cache-matched-key|continue-on-error|\|\| true/);
  assert.doesNotMatch(web, /Restore verified Toolchain builds for Web|Prepare and verify cached Toolchain release/);
  assert.ok(web.indexOf('Acquire verified Toolchain release for Web') < web.indexOf('Build Web runtime dependencies'));
});

test('the consumer uses classified source identity and only Actions read permission', () => {
  assert.ok(acquire.includes('SOURCE_HEAD_SHA: ${{ needs.classify.outputs.headSha }}'));
  assert.ok(acquire.includes('CHANGED_PATHS: ${{ needs.classify.outputs.changedFiles }}'));
  assert.ok(acquire.includes('GH_TOKEN: ${{ github.token }}'));
  assert.match(web, /permissions:\n {6}contents: read\n {6}actions: read/);
  assert.doesNotMatch(web, /actions: write|contents: write|--repo |npm pack emception@/);
});

test('the acquired release must pass frozen identity verification before Web dependencies', () => {
  const verify = step(web, 'Verify acquired frozen Toolchain identity');
  assert.match(verify, /if: steps\.emception-web-release\.outputs\.required == 'true'/);
  assert.match(verify, /await verifyCodingCycleToolchain/);
  assert.match(verify, /artifacts\/toolchain\/release\/cdn\/manifest\.json/);
  assert.doesNotMatch(verify, /continue-on-error|allow-failure|\|\| true|--no-sandbox/);
  assert.ok(web.indexOf('Verify acquired frozen Toolchain identity') < web.indexOf('Build Web runtime dependencies'));
});

test('the coding lane independently acquires and verifies the exact Toolchain release', () => {
  assert.match(coding, /timeout-minutes: 360/);
  assert.match(codingAcquire, /id: emception-coding-release/);
  assert.ok(codingAcquire.includes('SOURCE_TREE_SHA="$(git rev-parse \'HEAD^{tree}\')" python3 scripts/ci/acquire-emception-release.py --wait-seconds 19800'));
  assert.ok(codingAcquire.includes('SOURCE_HEAD_SHA: ${{ needs.classify.outputs.headSha }}'));
  assert.ok(codingAcquire.includes('CHANGED_PATHS: ${{ needs.classify.outputs.changedFiles }}'));
  assert.ok(codingAcquire.includes('GH_TOKEN: ${{ github.token }}'));
  assert.match(coding, /permissions:\n {6}contents: read\n {6}actions: read/);

  const verify = step(coding, 'Verify acquired frozen Toolchain identity');
  assert.match(verify, /if: steps\.emception-coding-release\.outputs\.required == 'true'/);
  assert.match(verify, /await verifyCodingCycleToolchain/);
  assert.ok(coding.indexOf('Acquire verified Toolchain release for coding') < coding.indexOf('Build coding runtime dependencies'));
  assert.ok(coding.indexOf('Verify acquired frozen Toolchain identity') < coding.indexOf('Build coding runtime dependencies'));
  assert.doesNotMatch(codingAcquire + verify, /continue-on-error|allow-failure|\|\| true|--no-sandbox/);
});

test('repository policy builds only public executor SDK prerequisites before the owned package', () => {
  const contracts = step(policy, 'Verify grading and JavaScript runtime contracts');
  assertExecutorCommands(contracts, [
    'pnpm --filter emception run build:ts',
    'pnpm --filter @gameguild/emception-xterm run build',
    'pnpm --filter @gameguild/emception-browser run build',
    'pnpm --filter @game-guild/grading-executor-code test',
  ]);
});

test('coding CI executes packaged native controls and retains their private technical evidence', () => {
  const native = step(coding, 'Verify packaged Code executor');
  assertExecutorCommands(native, ['test', 'test:consumers', 'test:migration', 'test:runtime:extraction']
    .map(command => `pnpm --filter @game-guild/grading-executor-code ${command}`));
  assert.ok(coding.indexOf('Build coding runtime dependencies') < coding.indexOf('Verify packaged Code executor'));
  assert.ok(coding.indexOf('Verify packaged Code executor') < coding.indexOf('Run coding assessment browser cycle'));
  assert.doesNotMatch(native, /continue-on-error:|allow-failure| {8}if:|--no-sandbox/);
  assert.match(step(coding, 'Upload coding assessment evidence'), /packages\/features\/grading-executor-code\/test-results/);
});

test('executor CI cannot replace an actual required command with an echo, comment or condition', () => {
  const native = step(coding, 'Verify packaged Code executor');
  const command = 'pnpm --filter @game-guild/grading-executor-code test:runtime:extraction';
  for (const replacement of [`echo ${command}`, `# ${command}`, `if false; then ${command}; fi`]) {
    assert.throws(() => assertExecutorCommands(native.replace(command, replacement), [command]));
  }
  assert.throws(() => assertExecutorCommands(native + '\n        if: false', [command]));
});

test('the producer publishes only after release gates and before the independent browser cycle', () => {
  const prepare = step(producer, 'Prepare verified Toolchain CDN provenance');
  const upload = step(producer, 'Upload verified Toolchain CDN for Web');
  assert.match(prepare, /python3 scripts\/ci\/acquire-emception-release\.py --prepare/);
  assert.ok(prepare.includes('SOURCE_TREE_SHA="$(git rev-parse \'HEAD^{tree}\')"'));
  assert.ok(prepare.includes('SOURCE_HEAD_SHA: ${{ github.event.pull_request.head.sha || github.sha }}'));
  assert.match(upload, /actions\/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9/);
  assert.ok(upload.includes('name: ${{ steps.web-release-provenance.outputs.artifact-name }}'));
  assert.match(upload, /release\/cdn\n {12}tools\/emception\/artifacts\/toolchain\/release\/provenance\.json/);
  assert.match(upload, /include-hidden-files: true/);
  assert.match(upload, /if-no-files-found: error/);
  assert.ok(producer.indexOf('Verify release gates and npm package contents') < producer.indexOf('Prepare verified Toolchain CDN provenance'));
  assert.ok(producer.indexOf('Upload verified Toolchain CDN for Web') < producer.indexOf('Run instructor and learner coding assessment cycle'));
  assert.doesNotMatch(upload, / {8}if:|continue-on-error|overwrite: true/);
});

test('producer detection covers every source or workflow change that requires delivery', () => {
  const pattern = emception.match(/if grep -Eq '([^']+)'/);
  assert.ok(pattern);
  const matches = new RegExp(pattern[1]);
  for (const path of ['tools/emception/toolchain/toolchain.lock.json', '.github/workflows/pr-verify.yml', '.github/workflows/emception.yml', 'scripts/ci/acquire-emception-release.py', 'scripts/ci/tests/acquire_emception_release_test.py', 'scripts/ci/tests/emception-web-artifacts.test.mjs', 'pnpm-lock.yaml', 'apps/web/scripts/coding-cycle-browser-e2e.mjs', 'apps/web/package.json', 'apps/web/scripts/coding-cycle-editor-support.mjs', 'apps/web/scripts/coding-cycle-editor-support.test.mjs', 'apps/web/scripts/coding-cycle-toolchain-support.mjs', 'apps/web/scripts/coding-cycle-toolchain-support.test.mjs']) {
    assert.ok(matches.test(path), 'Producer does not run for: ' + path);
  }
  assert.equal(matches.test('docs/readme.md'), false);
  assert.equal(matches.test('packages/features/coding-surface/src/coding-surface.tsx'), false);
  for (const helper of ['web-runtime', 'grading-transport', 'grading-observer']) {
    for (const suffix of ['.mjs', '.test.mjs']) {
      assert.ok(matches.test(`apps/web/scripts/coding-cycle-${helper}${suffix}`));
    }
  }
});

test('grading observer browser regression runs after Chromium installation and before the real cycle', () => {
  const install = emception.indexOf('      - name: Install Chromium for browser smoke tests');
  const observer = emception.indexOf('      - name: Verify grading acknowledgement observation');
  const cycle = emception.indexOf('      - name: Run instructor and learner coding assessment cycle');
  assert.ok(install >= 0 && observer > install && cycle > observer);
  const check = step(emception, 'Verify grading acknowledgement observation');
  assert.match(check, /node --test apps\/web\/scripts\/coding-cycle-grading-observer\.test\.mjs/);
  assert.doesNotMatch(check, /continue-on-error:| {8}if:/);
});

test('all existing Web credential, lint, type, test and production build gates remain mandatory', () => {
  const names = ['Build generated client', clientGateName, 'Build Web runtime dependencies', 'Generate Web route types', 'Lint Web', 'Lint suppression budget ratchet', 'Typecheck Web', 'Test Web', 'Build Web'];
  let previous = -1;
  for (const name of names) {
    const position = web.indexOf('      - name: ' + name + '\n');
    assert.ok(position > previous, 'Missing or out-of-order gate: ' + name);
    assert.doesNotMatch(step(web, name), /continue-on-error:|allow-failure| {8}if:/);
    previous = position;
  }
  assert.match(web, /if: needs\.classify\.outputs\.web == 'true'/);
  assert.match(web, /timeout-minutes: 360/);
  assertClientContractGate(web);
  assert.ok(web.indexOf(clientGateName) < web.indexOf('Acquire verified Toolchain release for Web'));
});

test('the pinned coding-cycle image keeps its bounded pull before actual execution', () => {
  const pull = step(producer, 'Pull pinned coding-cycle PostgreSQL image');
  assert.match(pull, /source scripts\/ci\/pull-ci-image\.sh/);
  assert.match(pull, /pull_ci_image "\$GAMEGUILD_TEST_POSTGRES_17_IMAGE"/);
  assert.doesNotMatch(pull, /\|\| true|continue-on-error:|docker run|docker rm|docker stop|docker prune/);
  assert.ok(producer.indexOf('Pull pinned coding-cycle PostgreSQL image') < producer.indexOf('Run instructor and learner coding assessment cycle'));
});

test('classification runs both source-delivery contracts before downstream jobs', () => {
  const classify = job(pr, 'classify');
  assert.match(classify, /node --test [^\n]*scripts\/ci\/tests\/emception-web-artifacts\.test\.mjs/);
  assert.ok(classify.includes("python3 -m unittest discover -s scripts/ci/tests -p 'acquire_emception_release_test.py'"));
});

test('the client contract rejects a missing suite or worker bound', () => {
  for (const requirement of [...clientSuites, '--maxWorkers=1']) {
    assert.ok(web.includes(requirement));
    const missingRequirement = web.replace(requirement, 'missing-required-client-argument');
    assert.throws(() => assertClientContractGate(missingRequirement),
      /The client gate must retain all required suites and the single-worker limit/);
  }
});
