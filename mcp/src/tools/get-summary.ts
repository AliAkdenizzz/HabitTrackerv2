import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type pg from "pg";
import type { DailyEntry, SleepData, BookData, SportData, DietData, StudyData, SwimmingData, VitaminData } from "../types.js";

const ALL_TRACKERS = ["sleep", "book", "sport", "swimming", "diet", "vitamin", "routine", "study"] as const;

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

export function registerGetSummary(server: McpServer, pool: pg.Pool, userId: number): void {
  server.tool(
    "get_summary",
    "Belirli tarih aralığında istatistik özeti oluştur (haftalık/aylık analiz için)",
    {
      start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      trackers: z
        .array(z.enum(ALL_TRACKERS))
        .optional()
        .describe("Hangi tracker'lar dahil edilsin (boş = hepsi)"),
    },
    async ({ start_date, end_date, trackers }) => {
      const result = await pool.query(
        `SELECT date::text, data FROM daily_entries
         WHERE user_id = $1 AND date BETWEEN $2 AND $3
         ORDER BY date ASC`,
        [userId, start_date, end_date]
      );

      if (result.rows.length === 0) {
        return {
          content: [{ type: "text", text: `${start_date} - ${end_date} arasında kayıt bulunamadı.` }],
        };
      }

      const entries: DailyEntry[] = result.rows.map((r) => ({ date: r.date, ...r.data }));
      const activeTrackers = trackers ?? [...ALL_TRACKERS];
      const summary: Record<string, unknown> = {
        period: { start: start_date, end: end_date, days_with_data: entries.length },
      };

      if (activeTrackers.includes("sleep")) {
        const sleepData = entries.map((e) => e.sleep as SleepData).filter(Boolean);
        summary.sleep = {
          avg_sleep_score: avg(sleepData.map((s) => s.sleep_score)),
          avg_total_sleep_min: avg(sleepData.map((s) => s.total_sleep_time)),
          avg_deep_sleep_min: avg(sleepData.map((s) => s.stage_deep)),
          avg_rem_min: avg(sleepData.map((s) => s.stage_rem)),
          avg_morning_energy: avg(sleepData.map((s) => s.morning_energy_score)),
        };
      }

      if (activeTrackers.includes("book")) {
        const bookData = entries.map((e) => e.book as BookData).filter(Boolean);
        const totalMins = bookData.map((b) => b.sessions.reduce((sum, s) => sum + s.minutes, 0));
        summary.book = {
          total_reading_minutes: totalMins.reduce((a, b) => a + b, 0),
          avg_minutes_per_day: avg(totalMins),
          flow_state_days: bookData.filter((b) => b.flow_state_achieved).length,
          avg_post_reading_mood: avg(bookData.map((b) => b.post_reading_mood)),
        };
      }

      if (activeTrackers.includes("sport")) {
        const sportData = entries.map((e) => e.sport as SportData).filter(Boolean);
        const workoutCounts: Record<string, number> = {};
        sportData.forEach((s) => {
          workoutCounts[s.workout_type] = (workoutCounts[s.workout_type] ?? 0) + 1;
        });
        summary.sport = {
          workout_counts: workoutCounts,
          avg_set_quality: avg(sportData.map((s) => s.set_quality)),
          avg_daily_steps: avg(sportData.map((s) => s.daily_steps)),
          avg_energy_focus: avg(sportData.map((s) => s.energy_focus)),
        };
      }

      if (activeTrackers.includes("swimming")) {
        const swimData = entries.map((e) => e.swimming as SwimmingData).filter(Boolean);
        const attended = swimData.filter((s) => s.attended);
        summary.swimming = {
          total_sessions: attended.length,
          avg_duration_min: avg(attended.map((s) => s.duration)),
          avg_mood_delta: avg(attended.map((s) => s.post_swim_mood - s.pre_swim_mood)),
        };
      }

      if (activeTrackers.includes("diet")) {
        const dietData = entries.map((e) => e.diet as DietData).filter(Boolean);
        const dailyCalories = dietData.map((d) => d.meals.reduce((sum, m) => sum + m.calories, 0));
        summary.diet = {
          avg_daily_calories: avg(dailyCalories),
          avg_morning_weight: avg(dietData.filter((d) => d.weight_morning > 0).map((d) => d.weight_morning)),
          avg_plan_adherence: avg(dietData.map((d) => d.daily_plan_adherence)),
        };
      }

      if (activeTrackers.includes("vitamin")) {
        const vitData = entries.map((e) => e.vitamin as VitaminData).filter(Boolean);
        summary.vitamin = {
          avg_adherence_score: avg(vitData.map((v) => v.adherence_score)),
        };
      }

      if (activeTrackers.includes("study")) {
        const studyData = entries.map((e) => e.study as StudyData).filter(Boolean);
        const totalMins = studyData.map((s) => s.sessions.reduce((sum, sess) => sum + sess.minutes, 0));
        summary.study = {
          total_study_minutes: totalMins.reduce((a, b) => a + b, 0),
          avg_minutes_per_day: avg(totalMins),
          avg_focus_score: avg(studyData.map((s) => s.focus_score)),
          avg_understanding: avg(studyData.map((s) => s.understanding_level)),
          days_studied: studyData.filter((s) => s.sessions.length > 0).length,
        };
      }

      return {
        content: [{ type: "text", text: JSON.stringify(summary, null, 2) }],
      };
    }
  );
}
