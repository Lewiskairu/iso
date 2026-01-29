import { getAllProducts, getRecommendedProducts } from "@/lib/db-helpers-products"

export default async function AdminRecommendedProductsPage() {
  const products = await getAllProducts(true)
  // For each product, get its recommended products
  const recommendedMap: Record<string, any[]> = {}
  for (const p of products) {
    recommendedMap[p.id] = await getRecommendedProducts(p.id)
  }
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Recommended Products Management</h1>
      <div className="space-y-8">
        {products.map((product) => (
          <div key={product.id} className="border rounded-lg p-4 bg-white dark:bg-gray-900">
            <div className="font-semibold text-lg mb-2">{product.name}</div>
            <div className="mb-2 text-sm text-gray-500">Current Recommendations:</div>
            <ul className="mb-2 list-disc list-inside">
              {recommendedMap[product.id].length === 0 && <li className="text-gray-400">None</li>}
              {recommendedMap[product.id].map((rec) => (
                <li key={rec.id}>{rec.name}</li>
              ))}
            </ul>
            <a href={`/admin/products/${product.id}`} className="text-blue-600 hover:underline text-sm">Edit Recommendations</a>
          </div>
        ))}
      </div>
    </div>
  )
}
