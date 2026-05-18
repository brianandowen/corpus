import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET: ?user_id=N filters; no filter returns all
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("user_id");

  const rows = userId
    ? await sql`
        SELECT id, user_id, record_date, weight_kg
        FROM weight_records WHERE user_id = ${Number(userId)}
        ORDER BY record_date ASC
      `
    : await sql`
        SELECT id, user_id, record_date, weight_kg
        FROM weight_records
        ORDER BY record_date ASC
      `;

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = Number((session.user as any).id);
  const body = await req.json();
  const { record_date, weight_kg } = body;

  if (!record_date || weight_kg == null) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const rows = await sql`
    INSERT INTO weight_records (user_id, record_date, weight_kg)
    VALUES (${userId}, ${record_date}, ${weight_kg})
    ON CONFLICT (user_id, record_date)
    DO UPDATE SET weight_kg = EXCLUDED.weight_kg
    RETURNING *
  `;
  return NextResponse.json(rows[0]);
}
