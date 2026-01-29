import { getProductById, getProductImages } from "@/lib/db-helpers-products"
import { notFound } from "next/navigation"

export default async function ProductImagePage({ params }: { params: { id: string, imageId: string } }) {
  const product = await getProductById(params.id)
  if (!product) return notFound()
  const images = await getProductImages(product.id)
  const image = images.find(img => String(img.id) === params.imageId)
  if (!image) return notFound()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <h1 className="text-2xl font-bold mb-4">{product.name} - Image</h1>
      <img
        src={image.imageUrl}
        alt={product.name + ' image'}
        className="rounded-lg border shadow-lg"
        style={{ maxWidth: '90vw', maxHeight: '70vh', objectFit: 'contain' }}
      />
      <div className="mt-4">
        <a href={`/products/${product.id}`} className="text-blue-600 hover:underline">Back to Product</a>
      </div>
    </div>
  )
}
