import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";

// Get all answers for an assessment
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const answers = await query(
    "SELECT * FROM user_answers WHERE assessment_id = $1 ORDER BY id ASC",
    [id]
  );
  return NextResponse.json(answers);
}

// Update evidence status for an answer
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { answer_id, evidence_status } = await req.json();
  const result = await query(
    "UPDATE user_answers SET evidence_status=$1 WHERE id=$2 AND assessment_id=$3 RETURNING *",
    [evidence_status, answer_id, id]
  );
  return NextResponse.json(result[0]);
}

// Submit or update an answer for an assessment
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { question_id, answer, evidence_url, evidence_status } = await req.json();
  // Upsert logic: insert if not exists, else update
  const result = await query(
    `INSERT INTO user_answers (assessment_id, question_id, answer, evidence_url, evidence_status)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (assessment_id, question_id)
     DO UPDATE SET answer = $3, evidence_url = $4, evidence_status = $5
     RETURNING *`,
    [id, question_id, answer, evidence_url, evidence_status || 'pending']
  );
  return NextResponse.json(result[0]);
}
