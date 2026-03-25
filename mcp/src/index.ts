import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import dotenv from "dotenv";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

import { getPool, closePool } from "./db.js";
import { resolveUser } from "./user.js";
import { registerGetEntry } from "./tools/get-entry.js";
import { registerSaveEntry } from "./tools/save-entry.js";
import { registerUpdateTracker } from "./tools/update-tracker.js";
import { registerListDates } from "./tools/list-dates.js";
import { registerGetSummary } from "./tools/get-summary.js";
import { registerAddMeal } from "./tools/add-meal.js";
import { registerLogStudy } from "./tools/log-study.js";

// Load .env.local from project root (two levels up from mcp/src/)
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../../.env.local") });
dotenv.config({ path: resolve(__dirname, "../../.env") });

async function main() {
  const pool = getPool();

  // Resolve user from MCP_USER_EMAIL env variable
  const user = await resolveUser(pool);
  console.error(`LifeOS MCP Server: ${user.name} (${user.email}) olarak giriş yapıldı.`);

  const server = new McpServer({
    name: "lifeos-tracker",
    version: "1.0.0",
  });

  // Register all tools
  registerGetEntry(server, pool, user.id);
  registerSaveEntry(server, pool, user.id);
  registerUpdateTracker(server, pool, user.id);
  registerListDates(server, pool, user.id);
  registerGetSummary(server, pool, user.id);
  registerAddMeal(server, pool, user.id);
  registerLogStudy(server, pool, user.id);

  // Graceful shutdown
  process.on("SIGINT", async () => {
    console.error("Kapatılıyor...");
    await closePool();
    process.exit(0);
  });
  process.on("SIGTERM", async () => {
    await closePool();
    process.exit(0);
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("LifeOS MCP Server çalışıyor (stdio)");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
