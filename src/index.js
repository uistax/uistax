#!/usr/bin/env node
import { Command } from "commander";
import { registry, platforms, detectPlatform, checkProject, getItem, addItems, writeRules } from "./core.js";

const program = new Command().name("uistax").description("UI rules, screens and components for AI coding agents").version(registry.version);
const run = (fn) => async (...args) => {
  try { await fn(...args); } catch (err) { console.error(err.message); process.exitCode = 1; }
};

program.command("init")
  .description("Write the UI rules into your agent's instruction file")
  .option("--agent <agent>", "claude | cursor | agents", "claude")
  .action(run(({ agent }) => console.log(`Rules written to ${writeRules({ agent })}`)));

program.command("add <items...>")
  .description("Copy screens, components or the PWA setup into your project")
  .option("--platform <platform>", `${platforms.join(" | ")} (detected from the project if omitted)`)
  .option("--dir <dir>", "output folder")
  .option("--force", "overwrite files you already have")
  .option("--dry-run", "show what would be written")
  .action(run((items, opts) => {
    const platform = opts.platform ?? detectPlatform();
    for (const id of items) getItem(id, platform);
    if (!opts.platform || !opts.dir) checkProject();
    const { written, skipped } = addItems(items, { ...opts, platform });
    for (const f of written) console.log(`${opts.dryRun ? "would add" : "added"}  ${f}`);
    for (const f of skipped) console.log(`kept   ${f} (already there; --force overwrites)`);
    if (opts.dryRun || !written.length) return;
    if (platform === "react" && items.some((i) => i !== "pwa")) console.log('\nSample data is built in: pass your own as props. See `npx uistax list`.');
    if (platform === "react" && items.includes("pwa")) {
      console.log(`\nPWA: in your entry file, import { registerPwa } from the uistax/pwa folder and call it in production:
  if (import.meta.env.PROD) registerPwa();
Then set the app name in public/manifest.webmanifest and replace the two icons.`);
    }
  }));

program.command("list")
  .description("List screens, components and extras")
  .action(() => {
    for (const [id, i] of Object.entries(registry.items)) console.log(`${id.padEnd(14)}${i.type.padEnd(11)}${Object.keys(i.files).join(",").padEnd(15)}${i.description}`);
  });

program.command("mcp")
  .description("Run the MCP server (stdio)")
  .action(run(async () => (await import("./mcp.js")).serve()));

await program.parseAsync();
