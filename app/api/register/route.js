import { NextResponse } from "next/server";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function POST(req) {
  const client = await pool.connect();
  try {
    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "email と passwordとname は必須です" },
        { status: 400 }
      );
    }

    const existing = await pool.query(
      `SELECT id
       FROM neon_auth."user"
       WHERE email = $1`,
      [email]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "このメールアドレスはすでに登録されています" },
        { status: 409 }
      );
    }

    const userId = crypto.randomUUID();
    const accountId = crypto.randomUUID();
    const displayName = name;
    const now = new Date().toISOString();

    await client.query("BEGIN");
    await client.query(
      `INSERT INTO neon_auth."user"
      (id, name, email, "emailVerified", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, displayName, email, false, now, now]
    );
    await client.query(
      `INSERT INTO neon_auth.account
        (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [accountId, email, "credential", userId, password, now, now]
    );
    await client.query("COMMIT");

    return NextResponse.json(
      {
        user: {
          id: userId,
          email,
          name: displayName,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // ROLLBACK自体の失敗は無視して元のエラーを返す
    }
    console.error("POST /api/register error:", err);
    return NextResponse.json(
      { error: "ユーザー登録に失敗しました" },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}