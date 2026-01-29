import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { userId, termsId } = await req.json();
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("host") || "";
  const userAgent = req.headers.get("user-agent") || "";
  await query(
    "INSERT INTO user_terms_acceptances (user_id, terms_id, ip_address, user_agent) VALUES ($1, $2, $3, $4)",
    [userId, termsId, ip, userAgent]
  );
  return NextResponse.json({ success: true });
}
