import { NextResponse } from "next/server";
import { Pool } from "pg";
// export const dynamic = 'force-dynamic';
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function GET(req) {
  const searchParams = req.nextUrl?.searchParams ?? new URL(req.url).searchParams;
  const userId = searchParams.get("userId");
  const { rows } = await pool.query(
    `SELECT id, user_id, address, created_at
     FROM public.addresses
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return NextResponse.json(rows);
}

export async function POST(req) {
  const { userId, text } = await req.json();
  if (!userId || !text) {
      return NextResponse.json(
        { error: "userId と text は必須です" },
        { status: 400 }
      );
    }
  const id = crypto.randomUUID();
  const address = {
    id:id,
    user_id: userId,
    address: text,
    created_at: new Date().toISOString(),
  }

  await pool.query(
    `INSERT INTO public.addresses (id, user_id, address, created_at)
     VALUES ($1, $2, $3, $4)`,
    [id, userId, text, address.created_at]
  );

  return NextResponse.json(address);
}


