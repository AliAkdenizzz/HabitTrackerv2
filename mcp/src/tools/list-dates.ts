import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type pg from "pg";

export function registerListDates(server: McpServer, pool: pg.Pool, userId: number): void {
  server.tool(
    "list_entry_dates",
    "Kayıt olan tarihleri listele (en son tarihten eskiye doğru)",
    {
      limit: z.number().int().min(1).max(365).default(30).describe("Kaç tarih döndürülsün (varsayılan 30)"),
      offset: z.number().int().min(0).default(0).describe("Sayfalama için atlama sayısı"),
    },
    async ({ limit, offset }) => {
      const result = await pool.query(
        `SELECT date::text FROM daily_entries
         WHERE user_id = $1
         ORDER BY date DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      );

      const dates = result.rows.map((r) => r.date);

      return {
        content: [
          {
            type: "text",
            text: dates.length > 0
              ? `${dates.length} kayıt bulundu:\n${dates.join("\n")}`
              : "Henüz kayıt yok.",
          },
        ],
      };
    }
  );
}
