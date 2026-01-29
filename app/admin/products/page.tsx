import { requireRole } from "@/lib/auth-helpers"
import { queryAll } from "@/lib/db"
import { getAllCategories } from "@/lib/db-helpers-categories"
import { getSiteSetting } from "@/lib/db-helpers-settings"
import type { Product } from "@/lib/db-helpers-products"
import dynamic from "next/dynamic"

const AdminProductsClient = dynamic(() => import("./AdminProductsClient"), { ssr: false })

export default async function AdminProductsPage() {
  await requireRole("ADMIN")
  const rawProducts = await queryAll<any>(
    `SELECT * FROM products ORDER BY "createdAt" DESC`
  )
  const products = rawProducts.map(row => ({
    ...row,
    imageUrl: row.imageurl || null,
    mainCategoryId: row.maincategoryid || null,
    subCategoryId: row.subcategoryid || null,
    createdAt: row.createdat,
    updatedAt: row.updatedat,
  }))
  const categories = await getAllCategories()
  const currency = (await getSiteSetting("currency_code")) || "USD"
  const currencySymbol = (await getSiteSetting("currency_symbol")) || "$"
  return <AdminProductsClient products={products} categories={categories} currency={currency} currencySymbol={currencySymbol} />
}


