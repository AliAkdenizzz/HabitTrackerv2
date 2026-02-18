import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { verifyToken } from "@/lib/auth";

// POST /api/entries/archive
// Packages daily_entries older than 7 days into weekly → monthly → yearly archives.
// Guarded by a 24-hour cooldown per user (last_archived_at).
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    // Check 24-hour cooldown
    const cooldownResult = await pool.query(
      "SELECT last_archived_at FROM users WHERE id = $1",
      [user.id]
    );
    const lastArchived: Date | null = cooldownResult.rows[0]?.last_archived_at ?? null;
    if (lastArchived) {
      const hoursSince = (Date.now() - new Date(lastArchived).getTime()) / 3_600_000;
      if (hoursSince < 24) {
        return NextResponse.json({ message: "Archive skipped (cooldown)", skipped: true });
      }
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // ─────────────────────────────────────────────────────────────────
      // STEP 1: Daily → Weekly
      // Collect all daily_entries older than 7 days and group by ISO week.
      // ─────────────────────────────────────────────────────────────────
      const dailyRows = await client.query(
        `SELECT id, date, data,
                date_trunc('week', date)::date AS week_start
         FROM daily_entries
         WHERE user_id = $1 AND date < CURRENT_DATE - INTERVAL '7 days'
         ORDER BY date`,
        [user.id]
      );

      if (dailyRows.rows.length > 0) {
        // Group by week_start
        const byWeek = new Map<string, { ids: number[]; entries: Record<string, any> }>();
        for (const row of dailyRows.rows) {
          const weekKey: string = row.week_start.toISOString().split("T")[0];
          if (!byWeek.has(weekKey)) {
            byWeek.set(weekKey, { ids: [], entries: {} });
          }
          const group = byWeek.get(weekKey)!;
          group.ids.push(row.id);
          group.entries[row.date.toISOString().split("T")[0]] = row.data;
        }

        for (const [weekStart, group] of byWeek.entries()) {
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekEnd.getDate() + 6);
          const weekEndStr = weekEnd.toISOString().split("T")[0];

          await client.query(
            `INSERT INTO data_archives (user_id, granularity, start_date, end_date, data)
             VALUES ($1, 'weekly', $2, $3, $4)
             ON CONFLICT (user_id, granularity, start_date)
             DO UPDATE SET
               end_date = EXCLUDED.end_date,
               data = data_archives.data || EXCLUDED.data`,
            [user.id, weekStart, weekEndStr, JSON.stringify(group.entries)]
          );

          // Remove the archived daily entries
          await client.query(
            "DELETE FROM daily_entries WHERE id = ANY($1)",
            [group.ids]
          );
        }
      }

      // ─────────────────────────────────────────────────────────────────
      // STEP 2: Weekly → Monthly
      // Roll up weekly archives whose end_date is older than 28 days.
      // ─────────────────────────────────────────────────────────────────
      const weeklyRows = await client.query(
        `SELECT id, start_date, end_date, data,
                date_trunc('month', start_date)::date AS month_start
         FROM data_archives
         WHERE user_id = $1
           AND granularity = 'weekly'
           AND end_date < CURRENT_DATE - INTERVAL '28 days'
         ORDER BY start_date`,
        [user.id]
      );

      if (weeklyRows.rows.length > 0) {
        const byMonth = new Map<string, { ids: number[]; entries: Record<string, any> }>();
        for (const row of weeklyRows.rows) {
          const monthKey: string = row.month_start.toISOString().split("T")[0];
          if (!byMonth.has(monthKey)) {
            byMonth.set(monthKey, { ids: [], entries: {} });
          }
          const group = byMonth.get(monthKey)!;
          group.ids.push(row.id);
          // Merge all day entries from this weekly archive into the month group
          Object.assign(group.entries, row.data);
        }

        for (const [monthStart, group] of byMonth.entries()) {
          const monthEnd = new Date(monthStart);
          monthEnd.setMonth(monthEnd.getMonth() + 1);
          monthEnd.setDate(monthEnd.getDate() - 1);
          const monthEndStr = monthEnd.toISOString().split("T")[0];

          await client.query(
            `INSERT INTO data_archives (user_id, granularity, start_date, end_date, data)
             VALUES ($1, 'monthly', $2, $3, $4)
             ON CONFLICT (user_id, granularity, start_date)
             DO UPDATE SET
               end_date = EXCLUDED.end_date,
               data = data_archives.data || EXCLUDED.data`,
            [user.id, monthStart, monthEndStr, JSON.stringify(group.entries)]
          );

          await client.query(
            "DELETE FROM data_archives WHERE id = ANY($1)",
            [group.ids]
          );
        }
      }

      // ─────────────────────────────────────────────────────────────────
      // STEP 3: Monthly → Yearly
      // Roll up monthly archives whose end_date is older than 12 months.
      // ─────────────────────────────────────────────────────────────────
      const monthlyRows = await client.query(
        `SELECT id, start_date, end_date, data,
                date_trunc('year', start_date)::date AS year_start
         FROM data_archives
         WHERE user_id = $1
           AND granularity = 'monthly'
           AND end_date < CURRENT_DATE - INTERVAL '365 days'
         ORDER BY start_date`,
        [user.id]
      );

      if (monthlyRows.rows.length > 0) {
        const byYear = new Map<string, { ids: number[]; entries: Record<string, any> }>();
        for (const row of monthlyRows.rows) {
          const yearKey: string = row.year_start.toISOString().split("T")[0];
          if (!byYear.has(yearKey)) {
            byYear.set(yearKey, { ids: [], entries: {} });
          }
          const group = byYear.get(yearKey)!;
          group.ids.push(row.id);
          Object.assign(group.entries, row.data);
        }

        for (const [yearStart, group] of byYear.entries()) {
          const yearEnd = new Date(yearStart);
          yearEnd.setFullYear(yearEnd.getFullYear() + 1);
          yearEnd.setDate(yearEnd.getDate() - 1);
          const yearEndStr = yearEnd.toISOString().split("T")[0];

          await client.query(
            `INSERT INTO data_archives (user_id, granularity, start_date, end_date, data)
             VALUES ($1, 'yearly', $2, $3, $4)
             ON CONFLICT (user_id, granularity, start_date)
             DO UPDATE SET
               end_date = EXCLUDED.end_date,
               data = data_archives.data || EXCLUDED.data`,
            [user.id, yearStart, yearEndStr, JSON.stringify(group.entries)]
          );

          await client.query(
            "DELETE FROM data_archives WHERE id = ANY($1)",
            [group.ids]
          );
        }
      }

      // Update cooldown timestamp
      await client.query(
        "UPDATE users SET last_archived_at = NOW() WHERE id = $1",
        [user.id]
      );

      await client.query("COMMIT");

      return NextResponse.json({
        message: "Archive complete",
        daily_archived: dailyRows.rows.length,
        weekly_rolled: weeklyRows.rows.length,
        monthly_rolled: monthlyRows.rows.length,
      });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Archive error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
