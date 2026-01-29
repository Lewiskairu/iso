import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const standards = await query("SELECT * FROM standards ORDER BY created_at DESC");
  return NextResponse.json(standards);
}
