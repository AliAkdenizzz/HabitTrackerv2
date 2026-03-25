import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type pg from "pg";
import { getInitialState } from "../initial-state.js";
import type { DailyEntry } from "../types.js";

const TRACKER_NAMES = ["sleep", "book", "sport", "swimming", "diet", "vitamin", "routine", "study"] as const;
type TrackerName = typeof TRACKER_NAMES[number];

export function registerUpdateTracker(server: McpServer, pool: pg.Pool, userId: number): void {
  server.tool(
    "update_tracker",
    "Tek bir tracker'ın alanlarını kısmi olarak güncelle (örn: sleep score'u değiştir, yorum ekle)",
    {
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tarih YYYY-MM-DD formatında olmalı"),
      tracker: z.enum(TRACKER_NAMES).describe("Güncellenecek tracker: sleep | book | sport | swimming | diet | vitamin | routine | study"),
      fields: z.record(z.unknown()).describe("Güncellenecek alanlar (partial update)"),
    },
    async ({ date, tracker, fields }) => {
      // Read existing entry or use initial state
      const result = await pool.query(
        "SELECT data FROM daily_entries WHERE user_id = $1 AND date = $2",
        [userId, date]
      );

      let entry: DailyEntry;
      if (result.rows.length > 0) {
        entry = { date, ...result.rows[0].data } as DailyEntry;
      } else {
        entry = getInitialState(date);
      }

      // Merge fields into the specified tracker
      const trackerKey = tracker as TrackerName;
      const updatedTracker = { ...(entry[trackerKey] as unknown as Record<string, unknown>), ...fields };
      const updatedEntry = { ...entry, [trackerKey]: updatedTracker };

      // Save back
      const { date: _date, ...dataToSave } = updatedEntry;
      await pool.query(
        `INSERT INTO daily_entries (user_id, date, data)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, date) DO UPDATE SET data = $3, updated_at = NOW()`,
        [userId, date, JSON.stringify(dataToSave)]
      );

      return {
        content: [
          {
            type: "text",
            text: `${date} tarihli ${tracker} güncellendi:\n${JSON.stringify(updatedTracker, null, 2)}`,
          },
        ],
      };
    }
  );
}
