import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type pg from "pg";
import { getInitialState } from "../initial-state.js";
import type { DailyEntry, Meal } from "../types.js";

export function registerAddMeal(server: McpServer, pool: pg.Pool, userId: number): void {
  server.tool(
    "add_meal",
    "Diyete yemek ekle (belirli bir tarih için öğünü kaydet)",
    {
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tarih YYYY-MM-DD formatında olmalı"),
      content: z.string().describe("Yemek adı/açıklaması"),
      calories: z.number().min(0).describe("Kalori miktarı"),
      time: z.string().optional().describe("Saat (HH:MM formatında, opsiyonel)"),
      fat: z.number().min(0).optional().describe("Yağ (gram)"),
      carb: z.number().min(0).optional().describe("Karbonhidrat (gram)"),
      protein: z.number().min(0).optional().describe("Protein (gram)"),
      amount: z.number().min(0).optional().describe("Miktar"),
      unit: z.enum(["g", "adet", "porsiyon"]).optional().describe("Birim"),
    },
    async ({ date, content, calories, time, fat, carb, protein, amount, unit }) => {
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

      // Find next meal id
      const maxId = entry.diet.meals.length > 0
        ? Math.max(...entry.diet.meals.map((m: Meal) => m.id))
        : 0;

      const newMeal: Meal = {
        id: maxId + 1,
        content,
        calories,
        time: time ?? new Date().toTimeString().slice(0, 5),
        ...(fat !== undefined && { fat }),
        ...(carb !== undefined && { carb }),
        ...(protein !== undefined && { protein }),
        ...(amount !== undefined && { amount }),
        ...(unit !== undefined && { unit }),
      };

      entry.diet.meals.push(newMeal);

      const { date: _date, ...dataToSave } = entry;
      await pool.query(
        `INSERT INTO daily_entries (user_id, date, data)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, date) DO UPDATE SET data = $3, updated_at = NOW()`,
        [userId, date, JSON.stringify(dataToSave)]
      );

      const totalCal = entry.diet.meals.reduce((sum: number, m: Meal) => sum + m.calories, 0);

      return {
        content: [
          {
            type: "text",
            text: `${date} tarihine yemek eklendi: "${content}" (${calories} kcal)\nGünlük toplam: ${totalCal} kcal`,
          },
        ],
      };
    }
  );
}
