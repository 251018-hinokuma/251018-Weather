/** @jest-environment node */
import { NextResponse } from "next/server";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function DELETE(req, context) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { error: "id は必須です" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `DELETE FROM public.addresses
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "対象の住所が見つかりません" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Address deleted", id: result.rows[0].id });
  } catch (err) {
    console.error("DELETE /api/addresses/[id] error:", err);
    return NextResponse.json(
      { error: "住所の削除に失敗しました" },
      { status: 500 }
    );
  }
}