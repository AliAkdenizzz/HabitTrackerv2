import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type pg from "pg";

export function registerSaveEntry(server: McpServer, pool: pg.Pool, userId: number): void {
  server.tool(
    "save_entry",
    "Bir günün tüm takip verisini kaydet veya üzerine yaz",
    {
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tarih YYYY-MM-DD formatında olmalı"),
      data: z.record(z.unknown()).describe("DailyEntry JSON objesi (date alanı hariç)"),
    },
    async ({ date, data }) => {
      await pool.query(
        `INSERT INTO daily_entries (user_id, date, data)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, date) DO UPDATE SET data = $3, updated_at = NOW()`,
        [userId, date, JSON.stringify(data)]
      );

      return {
        content: [{ type: "text", text: `${date} için veri kaydedildi.` }],
      };
    }
  );
}
