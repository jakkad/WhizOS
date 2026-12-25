const fs = require("node:fs");
const os = require("node:os");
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
  fs.mkdirSync(path.join(release, "dashboard-plugin"), { recursive: true });
  for (const file of files) fs.copyFileSync(path.join(plugin, file), path.join(release, "dashboard-plugin", file));
  fs.copyFileSync(path.join(root, "README.md"), path.join(release, "README.md"));
  const top = new Set([".obsidian", "0 System", "100 Projects", "200 Brain", "300 Tracker", "400 Ops", "Start Here.md", "Tasks.md"]);
  const config = new Set([".obsidian/app.json", ".obsidian/appearance.json", ".obsidian/community-plugins.json",
    ".obsidian/core-plugins.json", ".obsidian/daily-notes.json", ".obsidian/templates.json"]);
  const assets = new Set(["manifest.json", "theme.css", "DM-Sans-LICENSE.txt", "IBM-Plex-Mono-LICENSE.txt"]);
  fs.cpSync(starter, path.join(release, "starter-vault"), { recursive: true, filter(source) {
    const parts = path.relative(starter, source).split(path.sep);
    const rel = parts.join("/");
    if (!rel) return true;
    if (!top.has(parts[0]) || fs.lstatSync(source).isSymbolicLink()) return false;
    if (parts[0] !== ".obsidian") return fs.statSync(source).isDirectory() ||
      [".md", ".base"].includes(path.extname(source)) || parts.at(-1) === ".gitkeep";
    if (parts.length === 1 || config.has(rel)) return true;
    const bucket = parts[1];
    if (bucket === "plugins") return parts.length === 2 || parts[2] === manifest.id &&
      (parts.length === 3 || parts.length === 4 && [...files, "data.json"].includes(parts[3]));
    if (bucket === "themes") return parts.length === 2 || parts[2] === "Ergond" &&
      (parts.length === 3 || parts.length === 4 && assets.has(parts[3]));
    return false;
  } });
  // Start with an empty catalog even if the starter vault was used for testing.
  const catalog = path.join(release, "starter-vault", "0 System", "40 Assets", "43 Plugin Assets");
  fs.mkdirSync(catalog, { recursive: true });
  fs.writeFileSync(path.join(catalog, "Inspiration Catalog.json"), "{}\n");
  fs.mkdirSync(output, { recursive: true });
  execFileSync("zip", ["-qrX", path.join(stage, "WhizOS.zip"), "WhizOS"], { cwd: stage });
  fs.copyFileSync(path.join(stage, "WhizOS.zip"), archive);
  console.log(archive);
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
}
