/**
 * Database Helper Functions for Categories
 */

import { query, queryOne, queryAll } from "./db"
import { generateId } from "./db-helpers"

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
  parentId: string | null
  order: number
  active: boolean
  createdAt: Date
  updatedAt: Date
}

export interface CreateCategoryData {
  name: string
  slug?: string
  description?: string | null
  imageUrl?: string | null
  parentId?: string | null
  order?: number
  active?: boolean
}

export interface UpdateCategoryData {
  name?: string
  slug?: string
  description?: string | null
  imageUrl?: string | null
  parentId?: string | null
  order?: number
  active?: boolean
}

function rowToCategory(row: any): Category | null {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.imageUrl,
    parentId: row.parentId,
    order: row.order || 0,
    active: row.active !== false,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }
}

export async function getAllCategories(includeInactive = false): Promise<Category[]> {
  const sql = includeInactive
    ? `SELECT * FROM categories ORDER BY "order" ASC, name ASC`
    : `SELECT * FROM categories WHERE active = TRUE ORDER BY "order" ASC, name ASC`
  const rows = await queryAll<any>(sql)
  return rows.map(rowToCategory).filter((c): c is Category => c !== null)
}

export async function getCategoryById(id: string): Promise<Category | null> {
  const row = await queryOne<any>(`SELECT * FROM categories WHERE id = $1`, [id])
  return rowToCategory(row)
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const row = await queryOne<any>(`SELECT * FROM categories WHERE slug = $1`, [slug])
  return rowToCategory(row)
}

export async function getCategoriesByParent(parentId: string | null, includeInactive = false): Promise<Category[]> {
  const sql = includeInactive
    ? `SELECT * FROM categories WHERE "parentId" = $1 ORDER BY "order" ASC, name ASC`
    : `SELECT * FROM categories WHERE "parentId" = $1 AND active = TRUE ORDER BY "order" ASC, name ASC`
  const rows = await queryAll<any>(sql, [parentId])
  return rows.map(rowToCategory).filter((c): c is Category => c !== null)
}

export async function createCategory(data: CreateCategoryData): Promise<Category> {
  const id = generateId()
  const now = new Date()
  const slug = data.slug || data.name.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "")

  await query(
    `INSERT INTO categories (id, name, slug, description, "imageUrl", "parentId", "order", active, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      id,
      data.name,
      slug,
      data.description || null,
      data.imageUrl || null,
      data.parentId || null,
      data.order || 0,
      data.active !== false,
      now,
      now,
    ]
  )

  const category = await getCategoryById(id)
  if (!category) throw new Error("Failed to create category")
  return category
}

export async function updateCategory(id: string, data: UpdateCategoryData): Promise<Category> {
  const updates: string[] = []
  const params: any[] = []
  let paramIndex = 1

  if (data.name !== undefined) {
    updates.push(`name = $${paramIndex++}`)
    params.push(data.name)
  }
  if (data.slug !== undefined) {
    updates.push(`slug = $${paramIndex++}`)
    params.push(data.slug)
  }
  if (data.description !== undefined) {
    updates.push(`description = $${paramIndex++}`)
    params.push(data.description)
  }
  if (data.imageUrl !== undefined) {
    updates.push(`"imageUrl" = $${paramIndex++}`)
    params.push(data.imageUrl)
  }
  if (data.parentId !== undefined) {
    updates.push(`"parentId" = $${paramIndex++}`)
    params.push(data.parentId)
  }
  if (data.order !== undefined) {
    updates.push(`"order" = $${paramIndex++}`)
    params.push(data.order)
  }
  if (data.active !== undefined) {
    updates.push(`active = $${paramIndex++}`)
    params.push(data.active)
  }

  updates.push(`"updatedAt" = $${paramIndex++}`)
  params.push(new Date())

  params.push(id)

  await query(
    `UPDATE categories SET ${updates.join(", ")} WHERE id = $${paramIndex}`,
    params
  )

  const category = await getCategoryById(id)
  if (!category) throw new Error("Failed to update category")
  return category
}

export async function deleteCategory(id: string): Promise<void> {
  await query(`DELETE FROM categories WHERE id = $1`, [id])
}

