import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const assessment = await queryOne("SELECT * FROM user_assessments WHERE id = $1", [id]);
  if (!assessment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(assessment);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { status, score, maturity_level } = await req.json();
  const result = await query(
    "UPDATE user_assessments SET status=$1, score=$2, maturity_level=$3 WHERE id=$4 RETURNING *",
    [status, score, maturity_level, id]
  );
  return NextResponse.json(result[0]);
}
