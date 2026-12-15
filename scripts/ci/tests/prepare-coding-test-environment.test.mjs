import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, stat, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { prepareCodingTestEnvironment } from '../prepare-coding-test-environment.mjs';

async function fixture(check) {
  const directory = await mkdtemp(join(tmpdir(), 'coding-ci-environment-'));
  const root = join(directory, 'checkout');
  const envFile = join(directory, 'github-env');
  await mkdir(root);
  await writeFile(envFile, '', { mode: 0o600 });
  try { await check({ root, envFile, directory, environment: { CI: 'true', GITHUB_ENV: envFile, RUNNER_TEMP: directory } }); }
  finally { await rm(directory, { recursive: true }); }
}

test('CI creates only a nonsecret marker and exports matching ephemeral credentials', () => fixture(async f => {
  const masks = [];
  await writeFile(f.envFile, 'EXISTING_SETTING=preserved\n');
  await prepareCodingTestEnvironment(f.root, f.environment, value => masks.push(value));
  const marker = await readFile(join(f.root, '.env'), 'utf8');
  const settings = Object.fromEntries((await readFile(f.envFile, 'utf8')).trim().split('\n').map(line => {
    const at = line.indexOf('=');
    assert.ok(at > 0);
    return [line.slice(0, at), line.slice(at + 1)];
  }));
  assert.equal((await stat(join(f.root, '.env'))).mode & 0o777, 0o600);
  for (const key of ['Authentication__JwtSecretKey', 'Jwt__SecretKey', 'AUTH_SECRET', 'NEXTAUTH_SECRET',
    'POSTGRES_PASSWORD', 'Seed__AdminPassword', 'E2E_SYSTEM_ADMIN_PASSWORD']) {
    assert.ok(settings[key]?.length >= 32, `Missing generated ${key}`);
    assert.ok(masks.includes(settings[key]));
    assert.ok(!marker.includes(settings[key]));
  }
  assert.equal(settings.Authentication__JwtSecretKey, settings.Jwt__SecretKey);
  assert.equal(settings.AUTH_SECRET, settings.NEXTAUTH_SECRET);
  assert.equal(settings.Seed__AdminPassword, settings.E2E_SYSTEM_ADMIN_PASSWORD);
  assert.equal(settings.EXISTING_SETTING, 'preserved');
  assert.equal(settings.NEXTAUTH_URL, 'http://localhost:3000');
  assert.equal(settings.API_BASE_URL, 'http://localhost:8080');
  assert.equal(settings.SeedData__ImportSnapshotCourses, 'false');
  assert.equal(settings.EmailDelivery__Enabled, 'false');
  assert.equal(settings.Database__FailStartupOnMigrationFailure, 'true');
  assert.equal(settings.Database__FailStartupOnSeedFailure, 'true');
  assert.ok(!Object.keys(settings).some(key => /CodeGradingWorker|TotpSecret/.test(key)));
}));

test('a symlink cannot export secrets outside the runner directory', () => fixture(async f => {
  const link = join(f.root, 'github-env-link');
  await symlink(f.envFile, link);
  await assert.rejects(prepareCodingTestEnvironment(f.root,
    { ...f.environment, RUNNER_TEMP: f.root, GITHUB_ENV: link }, () => {}), /RUNNER_TEMP/);
  await assert.rejects(stat(join(f.root, '.env')));
  assert.equal(await readFile(f.envFile, 'utf8'), '');
}));

test('CI setup refuses an existing developer file without overwriting or exporting anything', () => fixture(async f => {
  await writeFile(join(f.root, '.env'), 'existing developer configuration\n');
  await assert.rejects(prepareCodingTestEnvironment(f.root, f.environment, () => {}), { code: 'EEXIST' });
  assert.equal(await readFile(join(f.root, '.env'), 'utf8'), 'existing developer configuration\n');
  assert.equal(await readFile(f.envFile, 'utf8'), '');
}));

test('missing runner context or an environment file outside RUNNER_TEMP fails before writing', () => fixture(async f => {
  for (const environment of [{ ...f.environment, CI: 'false' }, { ...f.environment, GITHUB_ENV: '' },
    { ...f.environment, RUNNER_TEMP: '' }, { ...f.environment, RUNNER_TEMP: f.root }]) {
    await assert.rejects(prepareCodingTestEnvironment(f.root, environment, () => {}), /runner context|RUNNER_TEMP/);
    await assert.rejects(stat(join(f.root, '.env')));
    assert.equal(await readFile(f.envFile, 'utf8'), '');
  }
}));

test('a failed environment export removes only its newly acquired marker', () => fixture(async f => {
  const failure = new Error('Masking unavailable');
  await assert.rejects(prepareCodingTestEnvironment(f.root, f.environment, () => {
    throw failure;
  }), error => error === failure);
  await assert.rejects(stat(join(f.root, '.env')));
  assert.equal(await readFile(f.envFile, 'utf8'), '');
}));

test('different jobs receive different secrets', () => fixture(async first => fixture(async second => {
  await prepareCodingTestEnvironment(first.root, first.environment, () => {});
  await prepareCodingTestEnvironment(second.root, second.environment, () => {});
  assert.notEqual(await readFile(first.envFile, 'utf8'), await readFile(second.envFile, 'utf8'));
})));
