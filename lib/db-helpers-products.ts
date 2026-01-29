/**
 * Database Helper Functions for Products
 */

import { query, queryOne, queryAll } from "./db"
import { generateId } from "./db-helpers"

export interface Product {
  id: string
  name: string
  description: string
  price: number
  previousPrice?: number | null
  specialPrice?: number | null
  specialEvent?: string | null
  specialActive?: boolean
  specialStart?: Date | null
  specialEnd?: Date | null
  currency: string
  sku: string
  type: string
  mainCategoryId: string | null
  subCategoryId: string | null
  stock: number
  imageUrl: string | null
  active: boolean
  createdAt: Date
  updatedAt: Date
}

export interface CreateProductData {
  name: string
  description: string
  price: number
  previousPrice?: number | null
  specialPrice?: number | null
  specialEvent?: string | null
  specialActive?: boolean
  specialStart?: Date | null
  specialEnd?: Date | null
  currency?: string
  sku: string
  type: string
  mainCategoryId: string // Required
  subCategoryId?: string | null
  stock: number
  imageUrl?: string | null
  active?: boolean
}

export interface UpdateProductData {
  name?: string
  description?: string
  price?: number
  previousPrice?: number | null
  specialPrice?: number | null
  specialEvent?: string | null
  specialActive?: boolean
  specialStart?: Date | null
  specialEnd?: Date | null
  currency?: string
  sku?: string
  type?: string
  mainCategoryId?: string | null
  subCategoryId?: string | null
  stock?: number
  imageUrl?: string | null
  active?: boolean
}

function rowToProduct(row: any): Product | null {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: parseFloat(row.price || 0),
    previousPrice: row.previousprice ? parseFloat(row.previousprice) : null,
    specialPrice: row.specialprice ? parseFloat(row.specialprice) : null,
    specialEvent: row.specialevent || null,
    specialActive: row.specialactive === true,
    specialStart: row.specialstart ? new Date(row.specialstart) : null,
    specialEnd: row.specialend ? new Date(row.specialend) : null,
    currency: row.currency || "USD",
    sku: row.sku,
    type: row.type,
    mainCategoryId: row.maincategoryid || null,
    subCategoryId: row.subcategoryid || null,
    stock: parseInt(row.stock || 0),
    imageUrl: row.imageurl || null,
    active: row.active !== false,
    createdAt: new Date(row.createdat),
    updatedAt: new Date(row.updatedat),
  }
}

export async function getAllProducts(includeInactive = false): Promise<Product[]> {
  const sql = includeInactive
    ? `SELECT * FROM products ORDER BY "createdAt" DESC`
    : `SELECT * FROM products WHERE active = TRUE ORDER BY "createdAt" DESC`
  const rows = await queryAll<any>(sql)
  return rows.map(rowToProduct).filter((p): p is Product => p !== null)
}

export async function getProductsByCategory(categoryId: string, includeInactive = false): Promise<Product[]> {
  const sql = includeInactive
    ? `SELECT * FROM products WHERE "categoryId" = $1 ORDER BY "createdAt" DESC`
    : `SELECT * FROM products WHERE "categoryId" = $1 AND active = TRUE ORDER BY "createdAt" DESC`
  const rows = await queryAll<any>(sql, [categoryId])
  return rows.map(rowToProduct).filter((p): p is Product => p !== null)
}

export async function getProductById(id: string): Promise<Product | null> {
  const row = await queryOne<any>(`SELECT * FROM products WHERE id = $1`, [id])
  return rowToProduct(row)
}

export async function searchProducts(searchTerm: string, categoryId?: string | null): Promise<Product[]> {
  let sql = `SELECT * FROM products WHERE active = TRUE AND (LOWER(name) LIKE $1 OR LOWER(description) LIKE $1)`
  const params: any[] = [`%${searchTerm.toLowerCase()}%`]

  if (categoryId) {
    sql += ` AND "categoryId" = $2`
    params.push(categoryId)
  }

  sql += ` ORDER BY "createdAt" DESC`

  const rows = await queryAll<any>(sql, params)
  return rows.map(rowToProduct).filter((p): p is Product => p !== null)
}

export async function createProduct(data: CreateProductData): Promise<Product> {
  if (!data.mainCategoryId) {
    throw new Error("Main category is required for products")
  }

  const id = generateId()
  const now = new Date()

  await query(
    `INSERT INTO products (id, name, description, price, previousprice, specialprice, specialevent, specialactive, specialstart, specialend, currency, sku, type, maincategoryid, subcategoryid, stock, imageurl, active, createdat, updatedat)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)`,
    [
      id,
      data.name,
      data.description,
      data.price,
      data.previousPrice ?? null,
      data.specialPrice ?? null,
      data.specialEvent ?? null,
      data.specialActive ?? false,
      data.specialStart ?? null,
      data.specialEnd ?? null,
      data.currency || "USD",
      data.sku,
      data.type,
      data.mainCategoryId,
      data.subCategoryId || null,
      data.stock,
      data.imageUrl || null,
      data.active !== false,
      now,
      now,
    ]
  )

  const product = await getProductById(id)
  if (!product) throw new Error("Failed to create product")
  return product
}

export async function updateProduct(id: string, data: UpdateProductData): Promise<Product> {
  const updates: string[] = []
  const params: any[] = []
  let paramIndex = 1

  if (data.name !== undefined) {
    updates.push(`name = $${paramIndex++}`)
    params.push(data.name)
  }
  if (data.description !== undefined) {
    updates.push(`description = $${paramIndex++}`)
    params.push(data.description)
  }
  if (data.price !== undefined) {
    updates.push(`price = $${paramIndex++}`)
    params.push(data.price)
  }
  if (data.previousPrice !== undefined) {
    updates.push(`previousprice = $${paramIndex++}`)
    params.push(data.previousPrice)
  }
  if (data.specialPrice !== undefined) {
    updates.push(`specialprice = $${paramIndex++}`)
    params.push(data.specialPrice)
  }
  if (data.specialEvent !== undefined) {
    updates.push(`specialevent = $${paramIndex++}`)
    params.push(data.specialEvent)
  }
  if (data.specialActive !== undefined) {
    updates.push(`specialactive = $${paramIndex++}`)
    params.push(data.specialActive)
  }
  if (data.specialStart !== undefined) {
    updates.push(`specialstart = $${paramIndex++}`)
    params.push(data.specialStart)
  }
  if (data.specialEnd !== undefined) {
    updates.push(`specialend = $${paramIndex++}`)
    params.push(data.specialEnd)
  }
  if (data.currency !== undefined) {
    updates.push(`currency = $${paramIndex++}`)
    params.push(data.currency)
  }
  if (data.sku !== undefined) {
    updates.push(`sku = $${paramIndex++}`)
    params.push(data.sku)
  }
  if (data.type !== undefined) {
    updates.push(`type = $${paramIndex++}`)
    params.push(data.type)
  }
  if (data.mainCategoryId !== undefined) {
    updates.push(`maincategoryid = $${paramIndex++}`)
    params.push(data.mainCategoryId)
  }
  if (data.subCategoryId !== undefined) {
    updates.push(`subcategoryid = $${paramIndex++}`)
    params.push(data.subCategoryId)
  }
  if (data.stock !== undefined) {
    updates.push(`stock = $${paramIndex++}`)
    params.push(data.stock)
  }
  if (data.imageUrl !== undefined) {
    updates.push(`imageurl = $${paramIndex++}`)
    params.push(data.imageUrl)
  }
  if (data.active !== undefined) {
    updates.push(`active = $${paramIndex++}`)
    params.push(data.active)
  }

  updates.push(`updatedat = $${paramIndex++}`)
  params.push(new Date())

  params.push(id)

  await query(
    `UPDATE products SET ${updates.join(", ")} WHERE id = $${paramIndex}`,
    params
  )

  const product = await getProductById(id)
  if (!product) throw new Error("Failed to update product")
  return product
}

export async function deleteProduct(id: string): Promise<void> {
  await query(`DELETE FROM products WHERE id = $1`, [id])
}

// Product Images
export interface ProductImage {
  id: number;
  productId: string;
  imageUrl: string;
  sortOrder: number;
  createdAt: Date;
}

export async function getProductImages(productId: string): Promise<ProductImage[]> {
  const rows = await queryAll<any>(
    `SELECT * FROM product_images WHERE product_id = $1 ORDER BY sort_order ASC, created_at ASC`,
    [productId]
  );
  return rows.map((row: any) => ({
    id: row.id,
    productId: row.product_id,
    imageUrl: row.image_url,
    sortOrder: row.sort_order,
    createdAt: new Date(row.created_at),
  }));
}

export async function addProductImage(productId: string, imageUrl: string, sortOrder = 0): Promise<void> {
  await query(
    `INSERT INTO product_images (product_id, image_url, sort_order) VALUES ($1, $2, $3)`,
    [productId, imageUrl, sortOrder]
  );
}

export async function deleteProductImage(imageId: number): Promise<void> {
  await query(`DELETE FROM product_images WHERE id = $1`, [imageId]);
}

export async function updateProductImageOrder(imageId: number, sortOrder: number): Promise<void> {
  await query(`UPDATE product_images SET sort_order = $1 WHERE id = $2`, [sortOrder, imageId]);
}

// Product Recommendations
export interface ProductRecommendation {
  id: number;
  productId: string;
  recommendedProductId: string;
  sortOrder: number;
  createdAt: Date;
}

export async function getRecommendedProducts(productId: string): Promise<Product[]> {
  const rows = await queryAll<any>(
    `SELECT p.* FROM product_recommendations r JOIN products p ON r.recommended_product_id = p.id WHERE r.product_id = $1 ORDER BY r.sort_order ASC, r.created_at ASC`,
    [productId]
  );
  return rows.map(rowToProduct).filter((p): p is Product => p !== null);
}

export async function addRecommendedProduct(productId: string, recommendedProductId: string, sortOrder = 0): Promise<void> {
  await query(
    `INSERT INTO product_recommendations (product_id, recommended_product_id, sort_order) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [productId, recommendedProductId, sortOrder]
  );
}

export async function removeRecommendedProduct(productId: string, recommendedProductId: string): Promise<void> {
  await query(
    `DELETE FROM product_recommendations WHERE product_id = $1 AND recommended_product_id = $2`,
    [productId, recommendedProductId]
  );
}

export async function updateRecommendedProductOrder(productId: string, recommendedProductId: string, sortOrder: number): Promise<void> {
  await query(
    `UPDATE product_recommendations SET sort_order = $1 WHERE product_id = $2 AND recommended_product_id = $3`,
    [sortOrder, productId, recommendedProductId]
  );
}

// Category Recommendations
export async function getRecommendedCategories(productId: string): Promise<any[]> {
  const rows = await queryAll<any>(
    `SELECT c.* FROM product_category_recommendations r JOIN categories c ON r.category_id = c.id WHERE r.product_id = $1 ORDER BY r.sort_order ASC, r.created_at ASC`,
    [productId]
  );
  return rows;
}

export async function addRecommendedCategory(productId: string, categoryId: string, sortOrder = 0): Promise<void> {
  await query(
    `INSERT INTO product_category_recommendations (product_id, category_id, sort_order) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [productId, categoryId, sortOrder]
  );
}

export async function removeRecommendedCategory(productId: string, categoryId: string): Promise<void> {
  await query(
    `DELETE FROM product_category_recommendations WHERE product_id = $1 AND category_id = $2`,
    [productId, categoryId]
  );
}


