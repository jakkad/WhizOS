const fs = require("node:fs");
const os = require("node:os");
const { createHash } = require("node:crypto");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const plugin = path.resolve(__dirname, "..");
const root = path.dirname(plugin);
const manifest = require(path.join(plugin, "manifest.json"));
const packageInfo = require(path.join(plugin, "package.json"));
const versions = require(path.join(plugin, "versions.json"));
if (manifest.version !== packageInfo.version || versions[manifest.version] !== manifest.minAppVersion) {
  throw Error("Plugin, package, and compatibility version metadata disagree.");
}

const output = path.resolve(process.argv[2] ?? path.join(root, "dist"));
const archive = path.join(output, "WhizOS-" + manifest.version + "-rc.zip");
const files = ["main.js", "manifest.json", "styles.css", "DM-Sans-LICENSE.txt", "IBM-Plex-Mono-LICENSE.txt"];
const starter = path.join(root, "starter-vault");
const embedded = path.join(starter, ".obsidian", "plugins", manifest.id);
function equal(a, b) {
  return fs.readFileSync(a).equals(fs.readFileSync(b));
}
if (!equal(path.join(plugin, "src", "main.js"), path.join(plugin, "main.js"))) throw Error("Rebuild the plugin first.");
for (const file of files) {
  if (!equal(path.join(plugin, file), path.join(embedded, file))) throw Error("Starter copy is stale: " + file);
}
const stage = fs.mkdtempSync(path.join(os.tmpdir(), "whizos-release-"));
const release = path.join(stage, "WhizOS");
try {
  // Only stage reviewed bytes. Never walk a vault or copy local plugin state.
  const approved = require("./release-files.json");
  for (const [relative, digest] of Object.entries(approved)) {
    const parts = relative.split("/");
    if (parts.some(part => !part || part === "." || part === ".." || part.includes("\\")) ||
        /^(workspace.*|data)\.json$/i.test(parts.at(-1))) {
      throw Error("Invalid release path: " + relative);
    }
    let source = root;
    for (const part of parts) {
      source = path.join(source, part);
      const stat = fs.lstatSync(source);
      if (stat.isSymbolicLink()) throw Error("Symlink in release path: " + relative);
    }
    if (!fs.statSync(source).isFile()) throw Error("Expected a regular file: " + relative);
    const contents = fs.readFileSync(source);
    if (createHash("sha256").update(contents).digest("hex") !== digest) {
      throw Error("Review changed release file before packaging: " + relative);
    }
    const destination = path.join(release, relative);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, contents, { flag: "wx" });
  }
  fs.mkdirSync(output, { recursive: true });
  execFileSync("zip", ["-qrX", path.join(stage, "WhizOS.zip"), "WhizOS"], {
    cwd: stage, env: { PATH: process.env.PATH, COPYFILE_DISABLE: "1" }
  });
  fs.copyFileSync(path.join(stage, "WhizOS.zip"), archive);
  console.log(archive);
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
}
