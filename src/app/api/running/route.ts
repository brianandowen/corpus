import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("user_id");

  const rows = userId
    ? await sql`
        SELECT id, user_id, record_date, duration_minutes, distance_km, note
        FROM running_records WHERE user_id = ${Number(userId)}
        ORDER BY record_date DESC
      `
    : await sql`
        SELECT id, user_id, record_date, duration_minutes, distance_km, note
        FROM running_records ORDER BY record_date DESC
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
  const { record_date, duration_minutes, distance_km, note } = body;

  if (!record_date || !duration_minutes) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const rows = await sql`
    INSERT INTO running_records (user_id, record_date, duration_minutes, distance_km, note)
    VALUES (${userId}, ${record_date}, ${duration_minutes}, ${distance_km ?? null}, ${note ?? null})
    RETURNING *
  `;
  return NextResponse.json(rows[0]);
}
