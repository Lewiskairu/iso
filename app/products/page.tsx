import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import DisclaimerBanner from "@/components/DisclaimerBanner"
import { getAllProducts } from "@/lib/db-helpers-products"
import { getAllCategories } from "@/lib/db-helpers-categories"
import MarketplaceClient from "./MarketplaceClient"
import { getSiteSetting } from "@/lib/db-helpers-settings"

export default async function ProductsPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/auth/signin")
  }

  const products = await getAllProducts()
  const categories = await getAllCategories()
  const currencySymbol = (await getSiteSetting("currency_symbol")) || null
  const inventoryEnabled = (await getSiteSetting("inventory_enabled")) === "true"

  // Get category names for products - only include products with categories
  const productsWithCategories = (await Promise.all(
    products
      .filter((product) => product.mainCategoryId !== null) // Only products with a main category
      .map(async (product) => {
        const main = categories.find((c) => c.id === product.mainCategoryId)
        const sub = product.subCategoryId ? categories.find((c) => c.id === product.subCategoryId) : null
        return {
          ...product,
          categoryId: product.subCategoryId || product.mainCategoryId || null,
          categoryName: sub?.name || main?.name || null,
        }
      })
  )).filter((product) => product.categoryName !== null) // Only products with valid categories

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-2 inline-block"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Marketplace</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            ISO compliance templates, training, and resources
          </p>
        </div>

        <DisclaimerBanner />

        <MarketplaceClient
          products={productsWithCategories}
          categories={categories}
          currencySymbol={currencySymbol}
          inventoryEnabled={inventoryEnabled}
        />
      </div>
    </div>
  )
}
