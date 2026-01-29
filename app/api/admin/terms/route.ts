import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const terms = await query("SELECT * FROM terms_and_conditions ORDER BY created_at DESC");
  return NextResponse.json(terms);
}

export async function POST(req: NextRequest) {
  const { title, content, version, is_active } = await req.json();
  const result = await query(
    "INSERT INTO terms_and_conditions (title, content, version, is_active) VALUES ($1, $2, $3, $4) RETURNING *",
    [title, content, version, is_active]
  );
  return NextResponse.json(result[0]);
}
