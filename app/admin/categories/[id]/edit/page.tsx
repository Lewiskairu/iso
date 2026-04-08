import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { requireRole } from "@/lib/auth-helpers"
import { getCategoryById, getAllCategories } from "@/lib/db-helpers-categories"
import { notFound } from "next/navigation"
import CategoryForm from "@/components/admin/CategoryForm"

export default async function EditCategoryPage({
  params,
}: {
  params: { id: string }
}) {
  await requireRole("ADMIN")

  const [category, categories] = await Promise.all([
    getCategoryById(params.id),
    getAllCategories(true),
  ])

  if (!category) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/admin/categories" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 mb-2 inline-block">
            ← Back to Categories
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Edit Category</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Update category details</p>
        </div>

        <Card className="max-w-2xl dark:bg-gray-800">
          <CardHeader>
            <CardTitle>Category Details</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryForm category={category} categories={categories} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}








