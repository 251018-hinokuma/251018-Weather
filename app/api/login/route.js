import { NextResponse } from "next/server";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "email と password は必須です" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `SELECT u.id, u.email, u.name, a.password
       FROM neon_auth."user" AS u
       INNER JOIN neon_auth.account AS a
         ON a."userId" = u.id
       WHERE u.email = $1
         AND a."providerId" = 'credential'
       LIMIT 1`,
      [email]
    );

    const user = result.rows[0];
    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: "メールアドレスまたはパスワードが正しくありません" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    console.error("POST /api/login error:", err);
    return NextResponse.json(
      { error: "ログイン処理に失敗しました" },
      { status: 500 }
    );
  }
}