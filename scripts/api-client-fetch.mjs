/** @file Ratchet: every raw `fetch()` in apps/web must be a reviewed, classified entry. */

/**
 * Raw-fetch ratchet for the web app.
 *
 * Goal (issue #1587): backend calls belong to the generated client in
 * packages/infrastructure/client. Hand-written `fetch()` is allowed only where
 * the generated client cannot serve the call (third-party APIs, binary/stream
 * transports, same-origin BFF hops that have not been migrated yet). Every such
 * site is recorded with a note so the exception list stays a reviewed decision.
 *
 * Usage:
 *   node scripts/api-client-fetch.mjs --check    # CI: fail on new/unlisted fetch sites
 *   node scripts/api-client-fetch.mjs --update   # record the current tree (keeps existing notes)
 *   node scripts/api-client-fetch.mjs --table    # print the markdown inventory for the docs
 */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// API_CLIENT_FETCH_ROOT lets the contract test point the ratchet at a fixture tree.
const root = process.env.API_CLIENT_FETCH_ROOT
  ? resolve(process.env.API_CLIENT_FETCH_ROOT)
  : resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scanned = resolve(root, 'apps/web/src');
const baselineFile = resolve(root, 'scripts/api-client-fetch-baseline.json');

const SKIP_DIRS = new Set(['__tests__', 'test', 'node_modules', 'public', '.next']);
const SKIP_FILE = (name) =>
  /\.(test|spec)\.(ts|tsx|mts|cts)$/.test(name) || /\.d\.ts$/.test(name) || !/\.(ts|tsx)$/.test(name);

// Matches `fetch(`, `globalThis.fetch(`, and `fetch /* comment */ (`. The word
// boundary plus `\s*(?:/\*...*/\s*)*` gap keeps member calls like `http.fetch(`
// out (preceded by `.`) while tolerating inline comments inside the call head.
const FETCH_CALL = /(?<![\w.$])(?:globalThis\s*\.\s*)?fetch\s*(?:\/\*[\s\S]*?\*\/\s*)*\(/g;

/** Blank out comments (newlines kept) so prose like "profile fetch (" never counts. */
function stripComments(source) {
  let out = '';
  let i = 0;
  let quote = null;
  while (i < source.length) {
    const char = source[i];
    const next = source[i + 1];
    if (quote) {
      if (char === '\\') {
        out += char + (next ?? '');
        i += 2;
        continue;
      }
      if (char === quote) quote = null;
      out += char;
      i += 1;
      continue;
    }
    if (char === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') {
        out += ' ';
        i += 1;
      }
      continue;
    }
    if (char === '/' && next === '*') {
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
        out += source[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      out += '  ';
      i += 2;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') quote = char;
    out += char;
    i += 1;
  }
  return out;
}

async function scan(dir) {
  const files = new Map();
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      for (const [file, lines] of await scan(path)) files.set(file, lines);
      continue;
    }
    if (SKIP_FILE(entry.name)) continue;
    const source = stripComments(await readFile(path, 'utf8'));
    const lines = [];
    for (const match of source.matchAll(FETCH_CALL)) {
      lines.push(source.slice(0, match.index).split('\n').length);
    }
    if (lines.length > 0) files.set(relative(resolve(root, 'apps/web'), path), lines);
  }
  return files;
}

function parseArgs(argv) {
  const mode = argv.includes('--update') ? 'update' : argv.includes('--table') ? 'table' : 'check';
  return { mode };
}

async function readBaseline() {
  try {
    return JSON.parse(await readFile(baselineFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return { $comment: COMMENT, allow: {} };
    throw error;
  }
}

const COMMENT =
  'Raw fetch() sites in apps/web/src. Every GameGuild API call and same-origin /api BFF hop goes ' +
  'through @game-guild/client; this file only pins traffic the generated client cannot serve, and ' +
  'each note must start with "third-party:" or "browser asset:" (maintainer scope decision on ' +
  'issue #1587: external SDK-less integrations and script/WASM loads stay on the platform fetch). ' +
  'Regenerate with `node scripts/api-client-fetch.mjs --update`; never add an entry without a note.';

/** Notes must name one of the two accepted out-of-scope categories. */
const ALLOWED_NOTE = /^(?:third-party|browser asset):/;

const { mode } = parseArgs(process.argv.slice(2));
const current = await scan(scanned);
const baseline = await readBaseline();
const allow = baseline.allow ?? {};

if (mode === 'update') {
  const next = {};
  for (const file of [...new Set([...Object.keys(allow), ...current.keys()])].sort()) {
    const count = current.get(file)?.length ?? 0;
    if (count === 0) continue;
    next[file] = { fetch: count, note: allow[file]?.note ?? '' };
  }
  await writeFile(baselineFile, `${JSON.stringify({ $comment: COMMENT, allow: next }, null, 2)}\n`);
  const missing = Object.entries(next).filter(([, { note }]) => !note).map(([file]) => file);
  console.log(`api-client-fetch-baseline.json updated (${Object.keys(next).length} files).`);
  if (missing.length > 0) {
    console.error(`Add a note for ${missing.length} new entr${missing.length === 1 ? 'y' : 'ies'}:`);
    for (const file of missing) console.error(`  ${file}`);
    console.error('A new raw fetch() must either move to @game-guild/client or be third-party/browser-asset traffic.');
    process.exit(1);
  }
  process.exit(0);
}

if (mode === 'table') {
  console.log('| File | Line | Note |');
  console.log('| --- | --- | --- |');
  for (const file of [...current.keys()].sort()) {
    const note = allow[file]?.note ?? '_unclassified_';
    for (const line of current.get(file)) console.log(`| \`${file}\` | ${line} | ${note} |`);
  }
  process.exit(0);
}

const failures = [];
for (const [file, lines] of current) {
  const entry = allow[file];
  if (!entry) {
    failures.push(`new raw fetch in ${file}:${lines.join(',')} — use @game-guild/client or add a noted baseline entry`);
    continue;
  }
  if (!entry.note) failures.push(`baseline entry without a note: ${file}`);
  else if (!ALLOWED_NOTE.test(entry.note)) {
    failures.push(
      `${file}: note must start with "third-party:" or "browser asset:" — GameGuild API and BFF calls belong on @game-guild/client`,
    );
  }
  if (lines.length > entry.fetch) {
    failures.push(`${file}: ${entry.fetch} recorded fetch() calls, ${lines.length} now (add lines ${lines.slice(entry.fetch).join(',')})`);
  }
  if (lines.length < entry.fetch) {
    failures.push(`${file}: baseline records ${entry.fetch} fetch() calls but only ${lines.length} remain — run node scripts/api-client-fetch.mjs --update`);
  }
}
for (const file of Object.keys(allow)) {
  if (!current.has(file)) {
    failures.push(`${file}: baseline entry is stale (no fetch() calls left) — run node scripts/api-client-fetch.mjs --update`);
  }
}

const total = [...current.values()].reduce((sum, lines) => sum + lines.length, 0);
if (failures.length > 0) {
  console.error('Raw fetch ratchet failed:\n');
  for (const failure of failures) console.error(`  - ${failure}`);
  console.error(`\n${total} raw fetch() calls across ${current.size} files.`);
  process.exit(1);
}
console.log(`Raw fetch ratchet OK: ${total} reviewed call sites in ${current.size} files.`);
