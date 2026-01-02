import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { verifyToken } from "@/lib/auth";

// GET - Load entry for a specific date
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    if (!date) {
      return NextResponse.json({ error: "Date required" }, { status: 400 });
    }

    const result = await pool.query(
      "SELECT data FROM daily_entries WHERE user_id = $1 AND date = $2",
      [user.id, date]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ data: null });
    }

    return NextResponse.json({ data: result.rows[0].data });
  } catch (error) {
    console.error("GET entry error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST - Save/Update entry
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

    const { date, data } = await request.json();

    if (!date || !data) {
      return NextResponse.json(
        { error: "Date and data required" },
        { status: 400 }
      );
    }

    // Upsert (insert or update if exists)
    const result = await pool.query(
      `INSERT INTO daily_entries (user_id, date, data)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, date)
       DO UPDATE SET data = $3, updated_at = CURRENT_TIMESTAMP
       RETURNING id`,
      [user.id, date, JSON.stringify(data)]
    );

    return NextResponse.json({
      message: "Entry saved successfully",
      id: result.rows[0].id,
    });
  } catch (error) {
    console.error("POST entry error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// GET all dates for user
export async function PUT(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const result = await pool.query(
      "SELECT date FROM daily_entries WHERE user_id = $1 ORDER BY date DESC",
      [user.id]
    );

    const dates = result.rows.map((row) => row.date);

    return NextResponse.json({ dates });
  } catch (error) {
    console.error("GET dates error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
