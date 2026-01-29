import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";

// Get all clauses for a standard
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const clauses = await query(
    'SELECT * FROM clauses WHERE "isoStandardId" = $1 ORDER BY "order" ASC, id ASC',
    [id]
  );
  return NextResponse.json(clauses);
}

// Add a new clause to a standard
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { number, title, description, weight, order, createdAt, updatedAt } = await req.json();
  const clauseId = crypto.randomUUID();
  const result = await query(
    'INSERT INTO clauses (id, "isoStandardId", number, title, description, weight, "order", createdAt, updatedAt) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
    [clauseId, id, number, title, description, weight || 1.0, order, createdAt || new Date(), updatedAt || new Date()]
  );
  return NextResponse.json(result[0]);
}
