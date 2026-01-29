import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { queryOne, query } from "@/lib/db"

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  await requireRole("ADMIN")
  const userId = params.id
  const { name, role } = await req.json()

  if (!userId || !role) {
    return NextResponse.json({ error: "Missing user id or role" }, { status: 400 })
  }

  // Optionally validate role
  if (!["USER", "ADMIN", "PARTNER"].includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 })
  }

  // Update user
  await query(
    `UPDATE users SET name = $1, role = $2 WHERE id = $3`,
    [name, role, userId]
  )

  // Return updated user
  const updated = await queryOne(
    `SELECT id, email, name, role, "createdAt" FROM users WHERE id = $1`,
    [userId]
  )
  return NextResponse.json(updated)
}
