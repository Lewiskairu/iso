import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";

// List all assessments for the current user (userId from session/JWT)
export async function GET(req: NextRequest) {
  // TODO: Replace with actual user ID from session/auth
  const userId = req.headers.get("x-user-id");
  const assessments = await query(
    "SELECT * FROM user_assessments WHERE user_id = $1 ORDER BY started_at DESC",
    [userId]
  );
  return NextResponse.json(assessments);
}

// Start a new assessment
export async function POST(req: NextRequest) {
  try {
    const { user_id, standard_id, standard_version } = await req.json();
    if (!user_id || !standard_id || !standard_version) {
      console.error('[CREATE ASSESSMENT] Missing required fields:', { user_id, standard_id, standard_version });
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const result = await query(
      "INSERT INTO user_assessments (user_id, standard_id, standard_version) VALUES ($1, $2, $3) RETURNING *",
      [user_id, standard_id, standard_version]
    );
    console.log('[CREATE ASSESSMENT] Created assessment:', result[0]);
    return NextResponse.json(result[0]);
  } catch (err) {
    console.error('[CREATE ASSESSMENT ERROR]', err);
    return NextResponse.json({ error: 'Failed to create assessment' }, { status: 500 });
  }
}
