import { randomBytes } from 'node:crypto';
import { appendFile, realpath, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * @param {string} rootDirectory
 * @param {Readonly<Record<string, string | undefined>>} environment
 * @param {(value: string) => void} mask
 * @returns {Promise<void>}
 */
export async function prepareCodingTestEnvironment(rootDirectory, environment, mask) {
  if (environment.CI !== 'true' || !environment.GITHUB_ENV || !environment.RUNNER_TEMP) {
    throw new Error('Disposable coding settings require the GitHub runner context.');
  }
  const envFile = await realpath(environment.GITHUB_ENV);
  const runnerTemp = await realpath(environment.RUNNER_TEMP);
  const location = relative(runnerTemp, envFile);
  if (!location || location === '..' || location.startsWith(`..${sep}`) || isAbsolute(location)) {
    throw new Error('GITHUB_ENV must be a file within RUNNER_TEMP.');
  }
  const jwt = randomBytes(32).toString('hex');
  const auth = randomBytes(32).toString('hex');
  const postgres = randomBytes(24).toString('hex');
  const admin = `Cgs!1${randomBytes(24).toString('hex')}`;
  const settings = {
    Authentication__JwtSecretKey: jwt, Jwt__SecretKey: jwt,
    AUTH_SECRET: auth, NEXTAUTH_SECRET: auth, NEXTAUTH_URL: 'http://localhost:3000',
    API_BASE_URL: 'http://localhost:8080', NEXT_PUBLIC_API_URL: 'http://localhost:8080',
    POSTGRES_HOST: 'localhost', POSTGRES_PORT: '5432', POSTGRES_DB: 'gameguild',
    POSTGRES_USER: 'postgres', POSTGRES_PASSWORD: postgres,
    Redis__Enabled: 'true', Redis__ConnectionString: 'localhost:6379',
    Seed__AdminEmail: 'admin@game-guild.com', E2E_SYSTEM_ADMIN_EMAIL: 'admin@game-guild.com',
    Seed__AdminPassword: admin, E2E_SYSTEM_ADMIN_PASSWORD: admin,
    SeedData__ImportSnapshotCourses: 'false', EmailDelivery__Enabled: 'false', AI__Enabled: 'false',
    Database__RunStartupInitialization: 'true', Database__FailStartupOnMigrationFailure: 'true',
    Database__FailStartupOnSeedFailure: 'true',
  };
  const marker = join(rootDirectory, '.env');
  await writeFile(marker, '# Disposable CI marker; settings are supplied through GITHUB_ENV.\n', { flag: 'wx', mode: 0o600 });
  try {
    for (const secret of [jwt, auth, postgres, admin]) mask(secret);
    await appendFile(envFile, Object.entries(settings).map(([key, value]) => `${key}=${value}\n`).join(''));
  } catch (error) {
    await unlink(marker);
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await prepareCodingTestEnvironment(fileURLToPath(new URL('../../', import.meta.url)), process.env,
    value => console.log(`::add-mask::${value}`));
}
