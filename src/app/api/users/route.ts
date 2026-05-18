import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await sql`
    SELECT id, username, display_name, baseline_weight
    FROM users ORDER BY id ASC
  `;
  return NextResponse.json(rows);
}
