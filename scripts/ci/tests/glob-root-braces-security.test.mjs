import assert from "node:assert/strict";
import * as fs from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// GHSA-c6wh-w8c3-cv3g (CVE-2026-144291): an absolute `ignore` pattern is
// silently dropped when the `root`/`cwd` path contains braces. The reported
// range is everything up to 14.0.5. The cause is in the TypeScript rewrite: an
// absolute pattern is anchored at `root` by pasting the resolved root path into
// a glob string and parsing that string again, so braces in the path are
// expanded. glob 7 has no such code. It matches an `ignore` pattern against
// each entry's path relative to the scanned directory, and never combines a
// pattern with the root. This file proves, on every installed copy of the
// attested release, that a brace in the root path never changes which entries
// are ignored: for relative patterns, for the advisory's absolute pattern, and
// for absolute paths taken from the fixture itself.
const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const virtualStore = join(repositoryRoot, "node_modules/.pnpm");
const require = createRequire(import.meta.url);

const attestedRoots = new Set();
for (const entry of fs.readdirSync(virtualStore, { withFileTypes: true })) {
  if (!entry.isDirectory() || !entry.name.startsWith("glob@7.2.3")) continue;
  const candidate = join(virtualStore, entry.name, "node_modules", "glob");
  if (fs.existsSync(candidate)) attestedRoots.add(fs.realpathSync(candidate));
}
assert.ok(attestedRoots.size > 0, "The installed dependency graph must contain glob 7.2.3");

const directoryNames = ["plain", "root{7,8}", "root{a,b,c}"];

const everything = ["keep.txt", "skip", "skip.log", "skip/inner.txt"];
const withoutSkipLog = ["keep.txt", "skip", "skip/inner.txt"];
const withoutSkipTree = ["keep.txt", "skip.log"];

const posix = value => value.replace(/\\/g, "/");

// Each rule: a name, the options it scans with (given the directory, so that an
// absolute rule can be written from the fixture's own path) and the entries it
// must leave. glob 7 never applies an absolute rule, with or without braces in
// the root, because the pattern cannot match a path relative to the scanned
// directory. `everything` records that. The relative rules do remove entries,
// so those results are not an artefact of ignoring being off.
const rules = [
  ["no rule", () => ({}), everything],
  ["a relative file rule", () => ({ ignore: ["skip.log"] }), withoutSkipLog],
  ["a relative directory rule", () => ({ ignore: ["skip/**"] }), withoutSkipTree],
  ["the advisory's absolute rule, alone", () => ({ ignore: ["/skip.log"] }), everything],
  ["an absolute directory rule, alone", () => ({ ignore: ["/skip/**"] }), everything],
  ["relative and absolute directory rules together", () => ({ ignore: ["skip/**", "/skip/**"] }), withoutSkipTree],
  ["a relative file rule, absolute output", () => ({ absolute: true, ignore: ["skip.log"] }), withoutSkipLog],
  ["the advisory's absolute rule, absolute output", () => ({ absolute: true, ignore: ["/skip.log"] }), everything],
  ["an absolute path to the fixture's file", directory => ({ ignore: [posix(join(directory, "skip.log"))] }), everything],
  ["an absolute path to the fixture's directory", directory => ({ ignore: [posix(join(directory, "skip")) + "/**"] }), everything],
];

function fixture(context) {
  const base = fs.mkdtempSync(join(tmpdir(), "glob-root-braces-"));
  context.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const directories = {};
  for (const name of directoryNames) {
    const directory = join(base, name);
    fs.mkdirSync(join(directory, "skip"), { recursive: true });
    fs.writeFileSync(join(directory, "keep.txt"), "fixture\n");
    fs.writeFileSync(join(directory, "skip.log"), "fixture\n");
    fs.writeFileSync(join(directory, "skip", "inner.txt"), "fixture\n");
    directories[name] = directory;
  }
  return directories;
}

// Entry names relative to the scanned directory, so that results taken from
// different directories compare equal. glob returns relative entries, or
// absolute ones with `absolute: true`. `**` also reports the scanned directory
// itself, which normalizes to an empty name and is dropped.
function relativeNames(directory, entries) {
  const prefix = directory.replace(/\\/g, "/");
  return entries
    .map(entry => entry.replace(/\\/g, "/"))
    .map(entry => entry === prefix ? "" : entry.startsWith(prefix + "/") ? entry.slice(prefix.length + 1) : entry)
    .filter(name => name !== "")
    .sort();
}

async function enumerate(glob, directory, options) {
  // No `mark`, as in the advisory's reproduction. With it, glob 7 leaves the
  // directory mark off an absolute entry on Linux and keeps it on Windows.
  const scanOptions = { cwd: directory, root: directory, ...options };
  const callback = await new Promise((done, reject) => glob("**", scanOptions, (error, entries) => error ? reject(error) : done(entries)));
  return {
    callback: relativeNames(directory, callback),
    sync: relativeNames(directory, glob.sync("**", scanOptions)),
  };
}

for (const root of attestedRoots) {
  test(`${root}: a brace in the root path never changes which entries are ignored`, async context => {
    const glob = require(root);
    const manifest = JSON.parse(fs.readFileSync(join(root, "package.json"), "utf8"));
    assert.equal(manifest.version, "7.2.3");
    for (const hook of ["preinstall", "install", "postinstall"]) assert.equal(manifest.scripts?.[hook], undefined);
    const directories = fixture(context);
    // Every directory, the braced ones included, is compared with the entries
    // written out for its rule, never only with another directory's result:
    // with no rule, each directory is seen to hold every entry, and a relative
    // rule is seen to remove entries in each of them.
    for (const [rule, options, expected] of rules) {
      for (const name of directoryNames) {
        const found = await enumerate(glob, directories[name], options(directories[name]));
        assert.deepEqual(found.callback, expected, `${name}: ${rule}`);
        assert.deepEqual(found.sync, expected, `${name}: ${rule}`);
      }
    }
  });
}
