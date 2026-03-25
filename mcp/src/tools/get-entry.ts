import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type pg from "pg";
import { getInitialState } from "../initial-state.js";

export function registerGetEntry(server: McpServer, pool: pg.Pool, userId: number): void {
  server.tool(
    "get_entry",
    "Belirli bir tarih için günlük takip verisini oku (uyku, diyet, spor, çalışma vb.)",
    {
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tarih YYYY-MM-DD formatında olmalı"),
    },
    async ({ date }) => {
      const result = await pool.query(
        "SELECT data FROM daily_entries WHERE user_id = $1 AND date = $2",
        [userId, date]
      );

      if (result.rows.length > 0) {
        const entry = { date, ...result.rows[0].data };
        return {
          content: [{ type: "text", text: JSON.stringify(entry, null, 2) }],
        };
      }

      // No entry found — return initial state
      const initial = getInitialState(date);
      return {
        content: [
          {
            type: "text",
            text: `${date} için kayıt bulunamadı. Varsayılan değerler:\n\n${JSON.stringify(initial, null, 2)}`,
          },
        ],
      };
    }
  );
}
