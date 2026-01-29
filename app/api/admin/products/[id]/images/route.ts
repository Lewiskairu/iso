import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { getProductImages, deleteProductImage } from '@/lib/db-helpers-products'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  await requireRole("ADMIN")
  const { id } = params
  const images = await getProductImages(id)
  return NextResponse.json(images)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string, imageId: string } }) {
  await requireRole("ADMIN")
  const { imageId } = params
  await deleteProductImage(Number(imageId))
  return NextResponse.json({ success: true })
}
