import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";

export const runtime = "nodejs";

// Get a single clause
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const clause = await queryOne("SELECT * FROM clauses WHERE id = $1", [id]);
  if (!clause) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(clause);
}

// Update a clause
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { title, description, order_num, is_critical } = await req.json();
  const result = await query(
    "UPDATE clauses SET title=$1, description=$2, order_num=$3, is_critical=$4 WHERE id=$5 RETURNING *",
    [title, description, order_num, is_critical, id]
  );
  return NextResponse.json(result[0]);
}

// Delete a clause
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  await query("DELETE FROM clauses WHERE id = $1", [id]);
  return NextResponse.json({ success: true });
}
