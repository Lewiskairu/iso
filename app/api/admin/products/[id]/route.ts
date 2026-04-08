import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { queryOne, query } from "@/lib/db"
import { addProductImage } from '@/lib/db-helpers-products'
import { promises as fs } from "fs"
import path from "path"
import { isValidImageFile, validateImageMagicBytes } from "@/lib/file-validation"

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  await requireRole("ADMIN")
  const { id } = params
  const contentType = req.headers.get("content-type") || ""
  if (!contentType.startsWith("multipart/form-data")) {
    return NextResponse.json({ error: "Content-Type must be multipart/form-data" }, { status: 400 })
  }
  const formData = await req.formData()
  const name = formData.get("name")
  const description = formData.get("description")
  const price = Number(formData.get("price"))
  const currency = formData.get("currency")
  const sku = formData.get("sku")
  const type = formData.get("type")
  const active = formData.get("active") !== "false"
  const mainCategoryId = formData.get("mainCategoryId")
  const subCategoryId = formData.get("subCategoryId")
  const stock = Number(formData.get("stock"))
  const previousPrice = formData.get("previousPrice")
  const specialPrice = formData.get("specialPrice")
  const specialEvent = formData.get("specialEvent")
  const specialActive = formData.get("specialActive") === "true"
  const specialStart = formData.get("specialStart") || null
  const specialEnd = formData.get("specialEnd") || null
  // Handle multiple images
  const images = formData.getAll('images')
  // Only update imageurl if a new image is uploaded (legacy)
  let imageUrl = null
  const image = formData.get("image")
  if (image && typeof image === "object" && "arrayBuffer" in image) {
    const validation = isValidImageFile(image as File)
    if (!validation.valid) return NextResponse.json({ error: validation.error }, { status: 400 })

    const buffer = Buffer.from(await image.arrayBuffer())
    if (!validateImageMagicBytes(buffer)) return NextResponse.json({ error: "Invalid image content" }, { status: 400 })

    const ext = path.extname(image.name).toLowerCase() || ".jpg"
    const fileName = `product_${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`
    const uploadPath = path.join(process.cwd(), "public", "uploads", fileName)
    await fs.writeFile(uploadPath, buffer)
    imageUrl = `/uploads/${fileName}`
    // Optionally add to product_images as well
    await addProductImage(id, imageUrl, 0)
  }
  // Save new images to disk and DB
  let sortOrder = 0
  for (const img of images) {
    if (img && typeof img === "object" && "arrayBuffer" in img) {
      const validation = isValidImageFile(img as File)
      if (!validation.valid) continue

      const buffer = Buffer.from(await img.arrayBuffer())
      if (!validateImageMagicBytes(buffer)) continue

      const ext = path.extname(img.name).toLowerCase() || ".jpg"
      const fileName = `product_${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`
      const uploadPath = path.join(process.cwd(), "public", "uploads", fileName)
      await fs.writeFile(uploadPath, buffer)
      const currentImageUrl = `/uploads/${fileName}`
      await addProductImage(id, currentImageUrl, sortOrder++)
    }
  }
  if (!name || !price || !currency || !sku || !type) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  // Always get the current imageUrl if a new image is not uploaded
  let finalImageUrl = imageUrl
  if (!finalImageUrl) {
    const current = await queryOne('SELECT imageurl FROM products WHERE id = $1', [id])
    finalImageUrl = current?.imageurl || null
  }
  await query(
    `UPDATE products SET name=$1, description=$2, price=$3, currency=$4, sku=$5, type=$6, active=$7, imageurl=$8, maincategoryid=$9, subcategoryid=$10, stock=$11, previousprice=$12, specialprice=$13, specialevent=$14, specialactive=$15, specialstart=$16, specialend=$17 WHERE id=$18`,
    [name, description, price, currency, sku, type, active, finalImageUrl, mainCategoryId, subCategoryId || null, stock, previousPrice || null, specialPrice || null, specialEvent || null, specialActive, specialStart, specialEnd, id]
  )
  const updated = await queryOne(`SELECT * FROM products WHERE id = $1`, [id])
  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  await requireRole("ADMIN")
  const { id } = params
  // Optionally: check if product exists first
  await query(`DELETE FROM products WHERE id = $1`, [id])
  return NextResponse.json({ success: true })
}
