import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";

export const runtime = "nodejs";

// Get a single question
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const question = await queryOne("SELECT * FROM questions WHERE id = $1", [id]);
  if (!question) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(question);
}

// Update a question
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { text, type, options, requires_evidence, order_num } = await req.json();
  const result = await query(
    "UPDATE questions SET text=$1, type=$2, options=$3, requires_evidence=$4, order_num=$5 WHERE id=$6 RETURNING *",
    [text, type, options, requires_evidence, order_num, id]
  );
  return NextResponse.json(result[0]);
}

// Delete a question
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  await query("DELETE FROM questions WHERE id = $1", [id]);
  return NextResponse.json({ success: true });
}
