import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { getRecommendedCategories, addRecommendedCategory, removeRecommendedCategory } from '@/lib/db-helpers-products'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  await requireRole("ADMIN")
  const { id } = params
  const recommended = await getRecommendedCategories(id)
  return NextResponse.json(recommended)
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  await requireRole("ADMIN")
  const { id } = params
  const { recommendedCategoryIds } = await req.json()
  // Remove all current recommendations
  const current = await getRecommendedCategories(id)
  for (const rec of current) {
    if (!recommendedCategoryIds.includes(rec.id)) {
      await removeRecommendedCategory(id, rec.id)
    }
  }
  // Add new recommendations
  for (const catId of recommendedCategoryIds) {
    if (!current.find(r => r.id === catId)) {
      await addRecommendedCategory(id, catId)
    }
  }
  return NextResponse.json({ success: true })
}
