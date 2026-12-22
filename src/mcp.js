import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { registry, platforms, rulesText, getItem } from "./core.js";

const text = (t) => ({ content: [{ type: "text", text: t }] });

export async function serve() {
  const server = new McpServer({ name: "uistax", version: registry.version });
  server.tool("get_rules", "UI rules and theme to follow before writing any screen.", {}, async () => text(rulesText()));
  server.tool("list_items", "List the free uistax screens, components and extras.", {}, async () =>
    text(Object.entries(registry.items).map(([id, i]) => `${id} (${i.type}, ${Object.keys(i.files).join("/")}): ${i.description}`).join("\n")));
  server.tool("get_item", "Source files for one item, including everything it imports. Binary files are returned base64-encoded.",
    { id: z.string(), platform: z.enum(platforms).default("react") },
    async ({ id, platform }) => {
      const files = getItem(id, platform).files[platform];
      const out = registry.platforms[platform];
      return text(files.map((f) => `=== ${f.root === "project" ? "" : `${out}/`}${f.path}${f.encoding ? ` (${f.encoding})` : ""} ===\n${f.content}`).join("\n"));
    });
  await server.connect(new StdioServerTransport());
}
