import { NextResponse } from "next/server";
import { Pool } from "pg";
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function DELETE(req) {
  const { id } = await req.json();
  await pool.query(
    `DELETE FROM public.addresses WHERE id = $1`,
    [id]
  );
  return NextResponse.json({ message: "Address deleted" });
}