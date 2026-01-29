import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { deleteCategory } from '@/lib/db-helpers-categories'

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  await requireRole("ADMIN")
  const { id } = params
  await deleteCategory(id)
  return NextResponse.json({ success: true })
}
