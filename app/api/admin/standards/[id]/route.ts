import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { query, queryOne } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const standard = await queryOne(
      "SELECT * FROM iso_standards WHERE id = $1",
      [id]
    );
    if (!standard) {
      return NextResponse.json({ error: "Standard not found" }, { status: 404 });
    }
    return NextResponse.json(standard);
  } catch (error: any) {
    console.error("Error fetching standard:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("ADMIN");
    const { id } = params;
    const { code, name, description, year, active } = await req.json();

    if (!code || !name || !year) {
      return NextResponse.json(
        { error: "Missing required fields: code, name, year" },
        { status: 400 }
      );
    }

    const updated = await queryOne(
      'UPDATE iso_standards SET code=$1, name=$2, description=$3, year=$4, active=$5, "updatedAt"=NOW() WHERE id=$6 RETURNING *',
      [code, name, description || null, year, active !== false, id]
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Standard not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Error updating standard:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("ADMIN");
    const { id } = params;

    // Check if standard exists
    const existing = await queryOne(
      "SELECT id FROM iso_standards WHERE id = $1",
      [id]
    );

    if (!existing) {
      return NextResponse.json(
        { error: "Standard not found" },
        { status: 404 }
      );
    }

    // Delete the standard
    await query("DELETE FROM iso_standards WHERE id = $1", [id]);

    return NextResponse.json({ success: true, message: "Standard deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting standard:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
