import { NextRequest, NextResponse } from "next/server";
import { queryOne, query } from "@/lib/db";

export const runtime = "nodejs";

// Get a single assessment by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const assessment = await queryOne("SELECT * FROM user_assessments WHERE id = $1", [id]);
  if (!assessment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(assessment);
}

// Update assessment status (e.g., submit, save draft)
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { status, completed_at, score, maturity_level } = await req.json();
  const result = await query(
    "UPDATE user_assessments SET status=$1, completed_at=$2, score=$3, maturity_level=$4 WHERE id=$5 RETURNING *",
    [status, completed_at, score, maturity_level, id]
  );
  return NextResponse.json(result[0]);
}
