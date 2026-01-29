import { NextResponse } from "next/server";
import { queryOne } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const latest = await queryOne(
    "SELECT * FROM terms_and_conditions WHERE is_active = TRUE ORDER BY version DESC, created_at DESC LIMIT 1"
  );
  if (!latest) {
    return NextResponse.json({ error: "No active terms found" }, { status: 404 });
  }
  return NextResponse.json(latest);
}
