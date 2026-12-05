import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const severityLevels = ['info', 'low', 'moderate', 'high', 'critical'];

const bracesAdvisory = {
  moduleName: 'braces',
  id: 'GHSA-vfj7-8cjw-p6xm',
  url: 'https://github.com/advisories/GHSA-vfj7-8cjw-p6xm',
  cve: 'CVE-2026-93687',
  patchedVersion: '3.0.3',
};
const sprintfAdvisory = {
  moduleName: 'sprintf-js',
  id: 'GHSA-hp3w-g68c-fv3c',
  url: 'https://github.com/advisories/GHSA-hp3w-g68c-fv3c',
  cve: 'CVE-2026-97058',
  patchedVersion: '1.1.3',
};
const deepmergeAdvisory = {
  moduleName: 'deepmerge',
  id: 'GHSA-gcqx-w48m-w2h4',
  url: 'https://github.com/advisories/GHSA-gcqx-w48m-w2h4',
  cve: 'CVE-2026-93753',
  patchedVersion: '4.3.1',
};
const picomatchAdvisory = {
  moduleName: 'picomatch',
  id: 'GHSA-fc5q-39xc-vjpf',
  url: 'https://github.com/advisories/GHSA-fc5q-39xc-vjpf',
  cve: 'CVE-2026-112366',
  // Both installed majors carry the vulnerable parser; each is locally patched.
  patchedVersions: ['4.0.7', '2.3.2'],
};
const globRootBracesAdvisory = {
  moduleName: 'glob',
  id: 'GHSA-c6wh-w8c3-cv3g',
  url: 'https://github.com/advisories/GHSA-c6wh-w8c3-cv3g',
  cve: 'CVE-2026-144291',
  // Not a local patch. glob 7 never anchors an absolute ignore pattern at the
  // root, so a brace in the root path cannot change which files are ignored.
  // The root-pasting code the advisory describes exists in glob 10 and later.
  // glob-root-braces-security.test.mjs proves that on the installed copies.
  attestedVersion: '7.2.3',
};

const readCounts = (report) => report?.metadata?.vulnerabilities;
const readAdvisories = (report) => report?.advisories;
const hasReportError = (report) => report?.error;
const isAdvisoryCollection = (advisories) => advisories && typeof advisories === 'object' && !Array.isArray(advisories);

const requireCompleteReport = (report, counts, advisories) => {
  if (hasReportError(report) || !counts || !isAdvisoryCollection(advisories)) {
    throw new Error('pnpm audit did not return a complete advisory report');
  }
};

const requireValidSeverityCount = (counts, level) => {
  if (!Number.isSafeInteger(counts[level]) || counts[level] < 0) {
    throw new Error(`Invalid pnpm audit vulnerability count: ${level}`);
  }
};

const requireValidSeverityCounts = (counts) => {
  for (const level of severityLevels) {
    requireValidSeverityCount(counts, level);
  }
};

const matchesAdvisoryIdentity = (advisory, expected) =>
  advisory.module_name === expected.moduleName && advisory.github_advisory_id === expected.id && advisory.url === expected.url;

const hasSingleExpectedCve = (advisory, expected) => Array.isArray(advisory.cves) && advisory.cves.length === 1 && advisory.cves[0] === expected.cve;

const hasOnlyPatchedFindings = (advisory, expected) => {
  const expectedVersions = expected.patchedVersions ?? [expected.patchedVersion ?? expected.attestedVersion];
  return Array.isArray(advisory.findings) && advisory.findings.length > 0 && advisory.findings.every((finding) => expectedVersions.includes(finding.version));
};

const matchesPatchedAdvisory = (advisory, expected) =>
  matchesAdvisoryIdentity(advisory, expected) && hasSingleExpectedCve(advisory, expected) && hasOnlyPatchedFindings(advisory, expected);

// A reported advisory is verified when it is a locally patched release whose
// installed bytes pass its security test, or the one glob attestation whose
// not-affected proof passes. Every flag is set only after that proof ran.
const isVerifiedAdvisory = (advisory, verifiedBracesPatch, verifiedSprintfPatch, verifiedDeepmergePatch, verifiedPicomatchPatch, verifiedGlobNotAffected) => {
  const knownBraces = verifiedBracesPatch && matchesPatchedAdvisory(advisory, bracesAdvisory);
  const knownSprintf = verifiedSprintfPatch && matchesPatchedAdvisory(advisory, sprintfAdvisory);
  const knownDeepmerge = verifiedDeepmergePatch && matchesPatchedAdvisory(advisory, deepmergeAdvisory);
  const knownPicomatch = verifiedPicomatchPatch && matchesPatchedAdvisory(advisory, picomatchAdvisory);
  const knownGlob = verifiedGlobNotAffected && matchesPatchedAdvisory(advisory, globRootBracesAdvisory);
  return knownBraces || knownSprintf || knownDeepmerge || knownPicomatch || knownGlob;
};

const requireVerifiedAdvisory = (advisory, verifiedBracesPatch, verifiedSprintfPatch, verifiedDeepmergePatch, verifiedPicomatchPatch, verifiedGlobNotAffected) => {
  if (!isVerifiedAdvisory(advisory, verifiedBracesPatch, verifiedSprintfPatch, verifiedDeepmergePatch, verifiedPicomatchPatch, verifiedGlobNotAffected)) {
    throw new Error(`Unmitigated dependency advisory: ${advisory.github_advisory_id ?? advisory.id ?? 'unknown'}`);
  }
};

const requireAllAdvisoriesVerified = (items, verifiedBracesPatch, verifiedSprintfPatch, verifiedDeepmergePatch, verifiedPicomatchPatch, verifiedGlobNotAffected) => {
  for (const advisory of items) {
    requireVerifiedAdvisory(advisory, verifiedBracesPatch, verifiedSprintfPatch, verifiedDeepmergePatch, verifiedPicomatchPatch, verifiedGlobNotAffected);
  }
};

const requireConsistentCounts = (reportedCount, findingCount) => {
  if (reportedCount !== findingCount) {
    throw new Error('pnpm audit metadata and advisory details disagree');
  }
};

const requireConsistentExitCode = (exitCode, advisoryCount) => {
  if (exitCode !== (advisoryCount === 0 ? 0 : 1)) {
    throw new Error(`pnpm audit failed or returned an inconsistent exit code: ${exitCode}`);
  }
};

const validateAuditReport = (report, exitCode, verifiedBracesPatch = false, verifiedSprintfPatch = false, verifiedDeepmergePatch = false, verifiedPicomatchPatch = false, verifiedGlobNotAffected = false) => {
  const counts = readCounts(report),
    advisories = readAdvisories(report);
  requireCompleteReport(report, counts, advisories);
  requireValidSeverityCounts(counts);
  const items = Object.values(advisories);
  const reportedCount = severityLevels.reduce((sum, level) => sum + counts[level], 0);
  requireAllAdvisoriesVerified(items, verifiedBracesPatch, verifiedSprintfPatch, verifiedDeepmergePatch, verifiedPicomatchPatch, verifiedGlobNotAffected);
  // pnpm counts each workspace finding, while advisories are deduplicated.
  // Only verified advisories reach this point, so every findings array exists.
  const findingCount = items.reduce((sum, advisory) => sum + advisory.findings.length, 0);
  requireConsistentCounts(reportedCount, findingCount);
  requireConsistentExitCode(exitCode, items.length);
  return { advisories: items.length, verifiedMitigations: items.length };
};

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  try {
    const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
    const patchCheck = spawnSync(
      process.execPath,
      [
        '--test',
        resolve(dirname(fileURLToPath(import.meta.url)), 'tests/braces-security.test.mjs'),
        resolve(dirname(fileURLToPath(import.meta.url)), 'tests/sprintf-security.test.mjs'),
        resolve(dirname(fileURLToPath(import.meta.url)), 'tests/deepmerge-security.test.mjs'),
        resolve(dirname(fileURLToPath(import.meta.url)), 'tests/picomatch-security.test.mjs'),
        resolve(dirname(fileURLToPath(import.meta.url)), 'tests/glob-root-braces-security.test.mjs'),
      ],
      { stdio: 'inherit' },
    );
    if (patchCheck.error || patchCheck.status !== 0) throw new Error('Installed dependency security patch verification failed');
    const result = validateAuditReport(report, Number(process.argv[3]), true, true, true, true, true);
    console.log(`Dependency audit passed: ${result.advisories} reported advisories, ${result.verifiedMitigations} verified mitigations`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

export { validateAuditReport };
