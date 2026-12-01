import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parentPort, workerData } from "node:worker_threads";

const require = createRequire(import.meta.url);
const { packageRoot, entry } = workerData;
const matcher = entry === "CommonJS"
  ? require(packageRoot)
  : await import(pathToFileURL(join(packageRoot, "dist/esm/index.js")).href);
const { Minimatch } = matcher;

// Globstar-parent splits are refused once they would explode, whatever the expansion cap.
// Release 11.0.7 answers them with a RangeError; earlier releases truncated the split, and
// before that it expanded without bound.
const adversarial = Array.from({ length: 22 }, (_, index) => `**/../segment${index}/leaf`).join("/");
assert.throws(() => new Minimatch(adversarial, { optimizationLevel: 2, braceExpandMax: 64 }), RangeError);
assert.equal(new Minimatch(adversarial, { optimizationLevel: 1 }).set.length, 1);

// The shape of GHSA-cf2h-pxjq-68xw: one row of wildcard-only parts, at the pattern length
// limit. Its compile was quadratic before release 11.0.7, seconds at this length; the
// worker's ten-second deadline and memory ceiling hold it to a bounded time and space.
const longWildcard = Array.from({ length: 32_000 }).fill("*").join("/");
assert.equal(new Minimatch(longWildcard, { optimizationLevel: 2 }).set.length, 1);

// Ordinary brace sets still expand and match as before.
const wide = new Minimatch("{candidate,*}/{0..749}", { optimizationLevel: 2 });
assert.equal(wide.match("other/700"), true);
assert.equal(wide.match(".private/700"), false);
const narrow = new Minimatch("{candidate,*}/{0..4}", { optimizationLevel: 2 });
assert.equal(narrow.match("other/3"), true);
assert.equal(narrow.match("other/9"), false);
parentPort.postMessage(entry);
