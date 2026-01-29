import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query } from "@/lib/db"

// DELETE /api/admin/assessments/delete-all - Delete all completed assessments
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    // Delete answers first (to avoid FK constraint), then assessments
    await query('DELETE FROM answers WHERE "assessmentId" IN (SELECT id FROM assessments WHERE status = \'COMPLETED\')')
    await query('DELETE FROM assessments WHERE status = \'COMPLETED\'')
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting assessments:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
