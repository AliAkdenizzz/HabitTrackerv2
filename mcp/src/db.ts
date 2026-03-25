import pg from "pg";

const { Pool } = pg;

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL environment variable is required");
    }

    // Enable SSL for Vercel Postgres (Neon) or when sslmode=require is in the URL
    const requireSsl =
      process.env.NODE_ENV === "production" ||
      connectionString.includes("sslmode=require") ||
      connectionString.includes("neon.tech");

    pool = new Pool({
      connectionString,
      ssl: requireSsl ? { rejectUnauthorized: false } : false,
    });
  }
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
