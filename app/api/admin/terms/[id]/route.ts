import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const term = await queryOne("SELECT * FROM terms_and_conditions WHERE id = $1", [id]);
  if (!term) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(term);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { title, content, version, is_active } = await req.json();
  const result = await query(
    "UPDATE terms_and_conditions SET title=$1, content=$2, version=$3, is_active=$4 WHERE id=$5 RETURNING *",
    [title, content, version, is_active, id]
  );
  return NextResponse.json(result[0]);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  await query("DELETE FROM terms_and_conditions WHERE id = $1", [id]);
  return NextResponse.json({ success: true });
}
