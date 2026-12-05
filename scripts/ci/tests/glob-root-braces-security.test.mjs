import assert from "node:assert/strict";
import * as fs from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// GHSA-c6wh-w8c3-cv3g (CVE-2026-144291): glob drops an absolute `ignore`
// pattern when the `root`/`cwd` path contains braces, because the resolved
// root is pasted into a glob string and brace-expanded when it is parsed
// again. That code exists in glob 10 and later. This file proves, on every
// installed copy of the attested release, that glob 7 is not affected: a
// brace in the root path never changes which entries are ignored.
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
const bracedNames = directoryNames.slice(1);

const ignoreOptions = [
  {},
  { ignore: ["skip.log"] },
  { ignore: ["/skip.log"] },
  { ignore: ["skip/**", "/skip/**"] },
  { absolute: true, ignore: ["skip.log", "/skip.log"] },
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
  const scanOptions = { cwd: directory, root: directory, mark: true, ...options };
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
    // The comparison below is not vacuous: without an ignore rule, every entry
    // of the fixture is found.
    const everything = await enumerate(glob, directories.plain, {});
    const entries = ["keep.txt", "skip.log", "skip/", "skip/inner.txt"];
    assert.deepEqual(everything.callback, entries);
    assert.deepEqual(everything.sync, entries);
    for (const options of ignoreOptions) {
      const expected = await enumerate(glob, directories.plain, options);
      for (const name of bracedNames) {
        assert.deepEqual(await enumerate(glob, directories[name], options), expected, `${name}: ${JSON.stringify(options)}`);
      }
    }
    // The comparison can fail: a relative ignore pattern does exclude entries,
    // in a braced directory as in a plain one.
    const ignored = await enumerate(glob, directories[directoryNames[1]], { ignore: ["skip.log", "skip/**"] });
    assert.deepEqual(ignored.callback, ["keep.txt"]);
    assert.deepEqual(ignored.sync, ["keep.txt"]);
  });
}
