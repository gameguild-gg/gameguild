import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { parentPort, workerData } from "node:worker_threads";

const require = createRequire(import.meta.url);
const { packageName, packageRoot, probe } = workerData;

if (packageName === "toml") {
  const toml = require(packageRoot);
  for (const literal of [
    "9".repeat(40_000),
    `0x${"f".repeat(40_000)}`,
    `0o${"7".repeat(40_000)}`,
    `0b${"1".repeat(40_000)}`,
  ]) {
    assert.throws(() => toml.parse(`value = ${literal}`), /64-bit/);
  }

  const tableCount = 20_000;
  const tables = toml.parse(Array.from({ length: tableCount }, (_, i) => `[[item${i}]]\nvalue = ${i}\n`).join(""));
  assert.equal(Object.keys(tables).length, tableCount);
  assert.equal(tables.item0[0].value, 0);
  assert.equal(tables.item19999[0].value, tableCount - 1);

  const depth = 20_000;
  const path = Array.from({ length: depth }, () => "part").join(".");
  for (const input of [`${path}.value = 1`, `[${path}]\nvalue = 1`]) {
    let table = toml.parse(input);
    for (let i = 0; i < depth; i++) table = table.part;
    assert.equal(table.value, 1);
  }
} else if (packageName === "ip-address") {
  const { Address4, Address6 } = require(packageRoot);
  for (const terminator of ["\n", "\r", "\u2028", "\u2029"]) {
    const address = `fe80::1${"%".repeat(100_000)}${terminator}invalid`;
    assert.throws(() => new Address6(address));
  }
  assert.throws(() => Address4.fromArpa(`${"1.".repeat(40_000)}in-addr.arpa.`), /at most 32 characters/);
} else if (packageName === "semver") {
  const semver = require(packageRoot);
  if (probe === "comparator-regex") {
    // The upstream regression preserves regex exports but forbids their use here.
    const token = semver.tokens?.COMPARATORTRIM ?? semver.src.findIndex(source => source.startsWith("(\\s*)((?:<|>)?=?)"));
    assert.ok(token >= 0);
    const regexes = [semver.re[token], semver.safeRe[token]];
    for (const regex of regexes) {
      assert.equal("> 1.2.3".replace(regex, "$1$2$3"), ">1.2.3");
      regex.exec = () => { throw new Error("Range parsing executed COMPARATORTRIM"); };
    }
    try {
      for (const loose of [false, true]) {
        for (const includePrerelease of [false, true]) {
          const options = { loose, includePrerelease };
          assert.equal(new semver.Range(">= 1.2.3 < 2.0.0", options).range, ">=1.2.3 <2.0.0");
          assert.equal(semver.satisfies("1.5.0", ">= 1.2.3 < 2.0.0", options), true);
        }
      }
    } finally {
      for (const regex of regexes) delete regex.exec;
    }
  } else if (probe === "long-prefix") {
    const prefix = "v".repeat(500_000);
    assert.equal(new semver.Range(`>= ${prefix}1`).range, ">=1.0.0");
    for (const input of [prefix, "=".repeat(500_000)]) {
      assert.throws(() => new semver.Range(input), TypeError);
      assert.equal(semver.validRange(input), null);
      assert.equal(semver.satisfies("1.2.3", input), false);
      assert.equal(semver.maxSatisfying(["1.2.3"], input), null);
    }
  } else {
    assert.fail(`Unexpected semver probe: ${probe}`);
  }
} else {
  assert.fail(`Unexpected parser package: ${packageName}`);
}

parentPort.postMessage(packageName);
