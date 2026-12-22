import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export const registry = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"));
export const platforms = Object.keys(registry.platforms);
const AGENT_FILES = { claude: "CLAUDE.md", cursor: ".cursorrules", agents: "AGENTS.md" };
const has = (obj, key) => Object.hasOwn(obj, key);
const START = "<!-- uistax:start -->";
const END = "<!-- uistax:end -->";

export function detectPlatform(cwd = ".") {
  return existsSync(join(cwd, "pubspec.yaml")) ? "flutter" : "react";
}

export function rulesText() {
  return `${registry.theme.trim()}\n\n${registry.rules.trim()}\n`;
}

export function getItem(id, platform) {
  if (!has(registry.items, id)) throw new Error(`Unknown item "${id}". Available: ${Object.keys(registry.items).join(", ")}`);
  const item = registry.items[id];
  if (!has(registry.platforms, platform)) throw new Error(`Platform "${platform}" is not available yet. Available: ${platforms.join(", ")}`);
  if (!has(item.files, platform)) throw new Error(`"${id}" is not available for ${platform}. It supports: ${Object.keys(item.files).join(", ")}`);
  return item;
}

/** Throws when the folder is not a project this package can write into without surprising someone. */
export function checkProject(cwd = ".") {
  if (existsSync(join(cwd, "pubspec.yaml"))) return;
  const file = join(cwd, "package.json");
  if (!existsSync(file)) throw new Error("No package.json or pubspec.yaml here. Run this in your project root, or pass --platform and --dir.");
  let pkg;
  try { pkg = JSON.parse(readFileSync(file, "utf8")); } catch { throw new Error("package.json is not valid JSON."); }
  if (pkg.dependencies?.["react-native"]) throw new Error("This is a React Native project. uistax has React (web) and Flutter items only, for now.");
}

/** Copies the items and everything they import. Existing files are kept unless force is set. */
export function addItems(ids, { platform, cwd = ".", dir, force = false, dryRun = false }) {
  const files = new Map();
  for (const id of ids) for (const file of getItem(id, platform).files[platform]) files.set(file.path, file);
  const out = resolve(cwd, dir ?? registry.platforms[platform]);
  const written = [], skipped = [];
  for (const [path, { content, root, encoding }] of files) {
    const dest = join(root === "project" ? resolve(cwd) : out, path);
    if (existsSync(dest) && !force) { skipped.push(dest); continue; }
    if (!dryRun) {
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, content, encoding ?? "utf8");
    }
    written.push(dest);
  }
  return { written, skipped };
}

export function writeRules({ agent = "claude", cwd = "." } = {}) {
  const name = has(AGENT_FILES, agent) ? AGENT_FILES[agent] : null;
  if (!name) throw new Error(`Unknown agent "${agent}". Use: ${Object.keys(AGENT_FILES).join(", ")}`);
  const path = join(cwd, name);
  const block = `${START}\n${rulesText()}${END}`;
  const old = existsSync(path) ? readFileSync(path, "utf8") : "";
  const from = old.indexOf(START), to = old.indexOf(END);
  if ((from === -1) !== (to === -1) || to < from) throw new Error(`${name} has a broken uistax block. Remove the ${START} / ${END} lines and run again.`);
  const next = from !== -1
    ? old.slice(0, from) + block + old.slice(to + END.length)
    : (old ? `${old.trimEnd()}\n\n` : "") + `${block}\n`;
  writeFileSync(path, next);
  return name;
}
