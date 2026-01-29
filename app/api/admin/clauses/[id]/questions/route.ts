import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";

// Get all questions for a clause
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const questions = await query(
    'SELECT * FROM questions WHERE "clauseId" = $1 ORDER BY "order" ASC, id ASC',
    [id]
  );
  return NextResponse.json(questions);
}

// Add a new question to a clause
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { text, description, type, options, requires_evidence, order, createdAt, updatedAt } = await req.json();
  const questionId = crypto.randomUUID();
  const result = await query(
    'INSERT INTO questions (id, "clauseId", text, description, type, options, requires_evidence, "order", createdAt, updatedAt) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *',
    [questionId, id, text, description, type, options, requires_evidence, order, createdAt || new Date(), updatedAt || new Date()]
  );
  return NextResponse.json(result[0]);
}
