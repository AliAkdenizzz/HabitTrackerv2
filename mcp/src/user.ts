import type pg from "pg";

export interface ResolvedUser {
  id: number;
  email: string;
  name: string;
}

export async function resolveUser(pool: pg.Pool): Promise<ResolvedUser> {
  const email = process.env.MCP_USER_EMAIL;
  if (!email) {
    throw new Error("MCP_USER_EMAIL environment variable is required");
  }

  const result = await pool.query<ResolvedUser>(
    "SELECT id, email, name FROM users WHERE email = $1",
    [email]
  );

  if (result.rows.length === 0) {
    throw new Error(`User not found for email: ${email}`);
  }

  return result.rows[0];
}
