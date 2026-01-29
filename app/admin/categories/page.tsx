import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { requireRole } from "@/lib/auth-helpers"
import { getAllCategories } from "@/lib/db-helpers-categories"
import { Plus, Edit, Folder, FolderOpen } from "lucide-react"
import CategoryDeleteButton from "@/components/admin/CategoryDeleteButton"

export default async function AdminCategoriesPage() {
  await requireRole("ADMIN")

  const categories = await getAllCategories(true) // Include inactive

  const rootCategories = categories.filter((c) => !c.parentId)
  const getChildren = (parentId: string) => categories.filter((c) => c.parentId === parentId)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <Link href="/admin" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 mb-2 inline-block">
              ← Back to Admin
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manage Categories</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Organize products into categories</p>
          </div>
          <Button asChild>
            <Link href="/admin/categories/new">
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Link>
          </Button>
        </div>

        {categories.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400 mb-4">No categories found.</p>
              <Button asChild>
                <Link href="/admin/categories/new">Create First Category</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {rootCategories.map((category) => {
              const categoryChildren = getChildren(category.id)
              return (
                <CategoryCard
                  key={category.id}
                  category={category}
                  categoryChildren={categoryChildren}
                  allCategories={categories}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function CategoryCard({
  category,
  categoryChildren,
  allCategories,
}: {
  category: any
  categoryChildren: any[]
  allCategories: any[]
}) {
  return (
    <Card className="dark:bg-gray-800">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            {categoryChildren.length > 0 ? (
              <FolderOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            ) : (
              <Folder className="h-5 w-5 text-gray-400" />
            )}
            <div>
              <CardTitle className="text-lg">
                {category.name}
                {" "}
                <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                  {category.parentId ? "(Sub Category)" : "(Main Category)"}
                </span>
              </CardTitle>
              <CardDescription>
                {category.slug} {!category.active && <span className="text-red-500">(Inactive)</span>}
                {category.parentId && (
                  <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                    Parent: {allCategories.find((c) => c.id === category.parentId)?.name || "Unknown"}
                  </span>
                )}
              </CardDescription>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/admin/categories/${category.id}/edit`}>
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Link>
            </Button>
            <CategoryDeleteButton
              categoryId={category.id}
              categoryName={category.name}
            />
          </div>
        </div>
      </CardHeader>
      {category.description && (
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-400">{category.description}</p>
        </CardContent>
      )}
      {categoryChildren.length > 0 && (
        <CardContent>
          <div className="ml-8 space-y-2 border-l-2 border-gray-200 dark:border-gray-700 pl-4">
            {categoryChildren.map((child) => {
              const childChildren = allCategories.filter((c) => c.parentId === child.id)
              return (
                <CategoryCard
                  key={child.id}
                  category={child}
                  categoryChildren={childChildren}
                  allCategories={allCategories}
                />
              )
            })}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

