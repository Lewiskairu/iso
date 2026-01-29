import { getProductById, getProductImages, getRecommendedProducts, getAllProducts } from "@/lib/db-helpers-products"
import { notFound } from "next/navigation"
import dynamic from "next/dynamic"
import ProductImageCarousel from "@/components/products/ProductImageCarousel"

const ProductAddToCartButton = dynamic(() => import("@/components/products/ProductAddToCartButton"), { ssr: false })

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = await getProductById(params.id)
  if (!product) return notFound()
  const images = await getProductImages(product.id)
  let recommended = await getRecommendedProducts(product.id)
  if (recommended.length === 0 && product.mainCategoryId) {
    // Fallback: recommend other products in the same main category
    const allProducts = await getAllProducts(false)
    recommended = allProducts.filter(
      p => p.id !== product.id && p.mainCategoryId === product.mainCategoryId
    ).slice(0, 8)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-12 md:gap-16">
        <div className="flex-1 flex flex-col items-center justify-start">
          {/* Product Images Carousel */}
          {images.length > 0 ? (
            <ProductImageCarousel images={images} productId={product.id} />
          ) : product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="rounded-lg object-cover border" style={{ width: 400, height: 400 }} />
          ) : null}
        </div>
        <div className="flex-1 flex flex-col justify-start">
          <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
          <div className="mb-6 text-lg text-gray-700 dark:text-gray-300 whitespace-pre-line">{product.description}</div>
          <div className="mb-6">
            {/* Special price logic: show specialPrice if active and in date range, else show price/previousPrice */}
            {product.specialActive && product.specialPrice &&
              (!product.specialStart || new Date(product.specialStart) <= new Date()) &&
              (!product.specialEnd || new Date(product.specialEnd) >= new Date()) ? (
              <>
                <div className="text-3xl font-bold text-red-600 flex items-center gap-2">
                  {product.currency} {Number.isInteger(product.specialPrice) ? product.specialPrice : product.specialPrice.toFixed(2)}
                  <span className="text-lg line-through text-gray-400 ml-2">
                    {product.currency} {Number.isInteger(product.price) ? product.price : product.price.toFixed(2)}
                  </span>
                  <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-semibold">
                    -{Math.round(((product.price - product.specialPrice) / product.price) * 100)}%
                  </span>
                </div>
                {product.specialEvent && (
                  <div className="text-xs text-red-500 font-semibold mt-1">{product.specialEvent} Special!</div>
                )}
              </>
            ) : (
              <div className="text-3xl font-bold flex items-center gap-2">
                {product.currency} {Number.isInteger(product.price) ? product.price : product.price.toFixed(2)}
                {product.previousPrice && product.previousPrice > product.price && (
                  <span className="text-lg line-through text-gray-400 ml-2">
                    {product.currency} {Number.isInteger(product.previousPrice) ? product.previousPrice : product.previousPrice.toFixed(2)}
                  </span>
                )}
                {product.previousPrice && product.previousPrice > product.price && (
                  <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-semibold">
                    -{Math.round(((product.previousPrice - product.price) / product.previousPrice) * 100)}%
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="mb-8">
            <ProductAddToCartButton product={product} />
          </div>
        </div>
      </div>
      {/* Recommended Products Section */}
      {recommended.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-semibold mb-4">Recommended Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {recommended.map((rec) => (
              <a key={rec.id} href={`/products/${rec.id}`} className="block bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition p-4 h-full">
                <img src={rec.imageUrl || '/placeholder.png'} alt={rec.name} className="rounded object-cover mb-3 mx-auto" style={{ width: 120, height: 120 }} />
                <div className="font-medium text-center text-base mb-1">{rec.name}</div>
                <div className="text-xs text-gray-500 text-center mb-2">{rec.currency} {Number.isInteger(rec.price) ? rec.price : rec.price.toFixed(2)}</div>
                <div className="flex justify-center">
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">View Product</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
