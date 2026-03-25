import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type pg from "pg";
import { getInitialState } from "../initial-state.js";
import type { DailyEntry, StudySession } from "../types.js";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function registerLogStudy(server: McpServer, pool: pg.Pool, userId: number): void {
  server.tool(
    "log_study_session",
    "Çalışma oturumu kaydet (ders adı, süre ve tamamlanma durumu)",
    {
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tarih YYYY-MM-DD formatında olmalı"),
      subject: z.string().describe("Ders / konu adı"),
      minutes: z.number().int().min(1).describe("Çalışma süresi (dakika)"),
      completed: z.boolean().default(true).describe("Oturum tamamlandı mı?"),
    },
    async ({ date, subject, minutes, completed }) => {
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

      const newSession: StudySession = {
        id: generateId(),
        subject,
        minutes,
        completed,
      };

      entry.study.sessions.push(newSession);

      const totalMinutes = entry.study.sessions.reduce((sum: number, s: StudySession) => sum + s.minutes, 0);

      const { date: _date, ...dataToSave } = entry;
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
            text: `${date} tarihine çalışma oturumu eklendi: "${subject}" - ${minutes} dakika\nGünlük toplam: ${totalMinutes} dakika (hedef: ${entry.study.total_target_minutes} dk)`,
          },
        ],
      };
    }
  );
}
