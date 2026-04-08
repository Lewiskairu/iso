import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { queryOne, query, queryAll } from "@/lib/db"
import { generateId } from "@/lib/db-helpers"
import { addProductImage } from '@/lib/db-helpers-products'
import { promises as fs } from "fs"
import path from "path"
import { isValidImageFile, validateImageMagicBytes } from "@/lib/file-validation"

export async function POST(req: NextRequest) {
  await requireRole("ADMIN")

  // Parse multipart/form-data
  const contentType = req.headers.get("content-type") || ""
  if (!contentType.startsWith("multipart/form-data")) {
    return NextResponse.json({ error: "Content-Type must be multipart/form-data" }, { status: 400 })
  }

  const formData = await req.formData()
  const name = formData.get("name")
  const description = formData.get("description")
  const price = Number(formData.get("price"))
  const sku = formData.get("sku")
  const type = formData.get("type")
  const active = formData.get("active") !== "false"
  const mainCategoryId = formData.get("mainCategoryId")
  const subCategoryId = formData.get("subCategoryId")
  const stock = Number(formData.get("stock"))
  let imageUrl = null

  // Handle multiple images
  const images = formData.getAll('images')

  const previousPrice = formData.get("previousPrice")
  const specialPrice = formData.get("specialPrice")
  const specialEvent = formData.get("specialEvent")
  const specialActive = formData.get("specialActive") === "true"
  const specialStart = formData.get("specialStart") || null
  const specialEnd = formData.get("specialEnd") || null

  if (!name || !price || !sku || !type || !mainCategoryId || isNaN(stock)) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  const id = generateId()
  await query(
    `INSERT INTO products (id, name, description, price, previousprice, specialprice, specialevent, specialactive, specialstart, specialend, sku, type, active, imageurl, maincategoryid, subcategoryid, stock) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
    [id, name, description, price, previousPrice || null, specialPrice || null, specialEvent || null, specialActive, specialStart, specialEnd, sku, type, active, null, mainCategoryId, subCategoryId || null, stock]
  )
  // Save images to disk and DB
  let sortOrder = 0
  for (const img of images) {
    if (img && typeof img === "object" && "arrayBuffer" in img) {
      // Validate the file before processing
      const validation = isValidImageFile(img as File)
      if (!validation.valid) {
        return NextResponse.json({ error: `Image validation failed: ${validation.error}` }, { status: 400 })
      }

      const buffer = Buffer.from(await img.arrayBuffer())

      // Validate magic bytes
      if (!validateImageMagicBytes(buffer)) {
        return NextResponse.json({ error: "Invalid image content" }, { status: 400 })
      }

      const ext = path.extname(img.name).toLowerCase() || ".jpg"
      const fileName = `product_${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`
      const uploadPath = path.join(process.cwd(), "public", "uploads", fileName)
      await fs.writeFile(uploadPath, buffer)
      const imageUrl = `/uploads/${fileName}`
      await addProductImage(id, imageUrl, sortOrder++)
    }
  }
  const created = await queryOne(
    `SELECT * FROM products WHERE id = $1`,
    [id]
  )
  return NextResponse.json(created)
}

export async function GET(req: NextRequest) {
  await requireRole("ADMIN")
  const url = new URL(req.url)
  if (url.searchParams.get("all") === "1") {
    const products = await queryAll<any>(`SELECT * FROM products ORDER BY name ASC`)
    return NextResponse.json(products)
  }
  return NextResponse.json([])
}
