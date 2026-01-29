import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { queryOne, query } from "@/lib/db"
import { generateId } from "@/lib/db-helpers"

export const runtime = "nodejs";

export async function GET() {
  try {
    const standards = await query("SELECT * FROM iso_standards ORDER BY created_at DESC");
    return NextResponse.json(standards);
  } catch (error: any) {
    console.error("Error fetching standards:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole("ADMIN")
    const { code, name, description, year, active } = await req.json()
    if (!code || !name || !year) {
      return NextResponse.json(
        { error: "Missing required fields: code, name, year" },
        { status: 400 }
      )
    }
    const id = generateId()
    await query(
      `INSERT INTO iso_standards (id, code, name, description, year, active, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
      [id, code, name, description || null, year, active !== false]
    )
    const created = await queryOne(
      `SELECT * FROM iso_standards WHERE id = $1`,
      [id]
    )
    return NextResponse.json(created)
  } catch (error: any) {
    console.error("Error creating standard:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
