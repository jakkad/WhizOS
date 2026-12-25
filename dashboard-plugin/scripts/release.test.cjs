const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync, spawnSync } = require("node:child_process");
const approved = require("./release-files.json");

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "whizos-pack-test-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const file of [...Object.keys(approved), "dashboard-plugin/src/main.js",
    "dashboard-plugin/package.json", "dashboard-plugin/versions.json",
    "dashboard-plugin/scripts/release.cjs", "dashboard-plugin/scripts/release-files.json"]) {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.resolve(__dirname, "../..", file), target);
  }
  return {
    vault: path.join(root, "starter-vault"),
    run: () => spawnSync(process.execPath, ["dashboard-plugin/scripts/release.cjs"], {
      cwd: root, encoding: "utf8"
    })
  };
}

test("release excludes personal files, settings and workspace history", t => {
  const { vault, run } = fixture(t);
  for (const file of ["100 Projects/Confidential.md", "300 Tracker/Private.base",
    "0 System/10 Manual/Draft.md", ".obsidian/workspace.json",
    ".obsidian/plugins/whizos-dashboard/data.json"]) {
    fs.writeFileSync(path.join(vault, file), "PRIVATE_TEST_MARKER");
  }
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  const archive = result.stdout.trim();
  const files = execFileSync("unzip", ["-Z1", archive], { encoding: "utf8" })
    .trim().split("\n").filter(name => !name.endsWith("/"));
  assert.deepEqual(files.sort(), Object.keys(approved).map(file => "WhizOS/" + file).sort());
  assert.doesNotMatch(execFileSync("unzip", ["-p", archive], {
    encoding: "utf8", maxBuffer: 8 * 1024 * 1024
  }), /PRIVATE_TEST_MARKER/);
});

test("release refuses personal edits even in approved files", t => {
  const { vault, run } = fixture(t);
  for (const file of ["Tasks.md", ".obsidian/app.json", "0 System/40 Assets/42 Templates/_review.md"]) {
    const target = path.join(vault, file);
    const original = fs.readFileSync(target);
    fs.appendFileSync(target, "PRIVATE_TEST_MARKER");
    const result = run();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Review changed release file/);
    fs.writeFileSync(target, original);
  }
});

test("release rejects symlinks in approved paths", t => {
  const { vault, run } = fixture(t);
  const manual = path.join(vault, "0 System/10 Manual");
  fs.renameSync(manual, manual + ".original");
  fs.symlinkSync(manual + ".original", manual, "dir");
  const result = run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Symlink in release path/);
});
