"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ButtonWithLoader } from "@/components/ui/button-with-loader"
import { Input } from "@/components/ui/input"
import { useCart } from "@/components/cart/CartProvider"
import { ShoppingCart, Package, Search, Filter } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Product as DbProduct } from "@/lib/db-helpers-products"

interface Product extends DbProduct {
  categoryId: string | null
  categoryName: string | null
}


interface Category {
  id: string
  name: string
  slug: string
}

interface MarketplaceClientProps {
  products: Product[]
  categories: Category[]
  currencySymbol?: string | null
  inventoryEnabled?: boolean
}

export default function MarketplaceClient({
  products: initialProducts,
  categories,
  currencySymbol = null,
  inventoryEnabled = false,
}: MarketplaceClientProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [addingToCart, setAddingToCart] = useState<string | null>(null)
  const { addItem } = useCart()

  const currencyToShow = currencySymbol
  const showInventory = inventoryEnabled

  // Filter products based on search and category
  const filteredProducts = initialProducts.filter((product) => {
    const matchesSearch =
      searchTerm === "" ||
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = selectedCategory === null || product.categoryId === selectedCategory

    return matchesSearch && matchesCategory && product.categoryId !== null // Only show products with categories
  })

  const handleAddToCart = async (product: Product) => {
    setAddingToCart(product.id)
    try {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        currency: product.currency,
        imageUrl: product.imageUrl,
        sku: product.sku,
      })
      // Small delay for visual feedback
      await new Promise((resolve) => setTimeout(resolve, 300))
    } finally {
      setAddingToCart(null)
    }
  }

  // Determine if product is on sale
  const isOnSale = (product: Product) => {
    return product.specialActive && product.specialPrice &&
      (!product.specialStart || new Date(product.specialStart) <= new Date()) &&
      (!product.specialEnd || new Date(product.specialEnd) >= new Date())
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header / Hero */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 rounded-2xl p-8 md:p-12 shadow-md relative overflow-hidden">
        <div className="relative z-10 text-center md:text-left">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
            Marketplace
          </h1>
          <p className="text-blue-100 text-lg max-w-2xl">
            Discover premium ISO standards, toolkits, and resources to elevate your business compliance.
          </p>
        </div>
        {/* Abstract decorative circles */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-20 -mb-10 w-40 h-40 bg-blue-400 opacity-10 rounded-full blur-2xl"></div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-6 sticky top-4 z-20 bg-gray-50/95 dark:bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-gray-50/75 py-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:static sm:bg-transparent">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-10 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:ring-blue-500 rounded-full shadow-sm"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-hide">
            <Button
              variant={selectedCategory === null ? "default" : "secondary"}
              onClick={() => setSelectedCategory(null)}
              size="sm"
              className={`rounded-full px-6 transition-all ${selectedCategory === null ? 'shadow-md' : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
            >
              All
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "secondary"}
                onClick={() => setSelectedCategory(category.id)}
                size="sm"
                className={`rounded-full px-6 whitespace-nowrap transition-all ${selectedCategory === category.id ? 'shadow-md' : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between px-2">
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {filteredProducts.length} Result{filteredProducts.length !== 1 ? 's' : ''} Found
        </span>
      </div>

      {/* Products grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center border border-dashed border-gray-300 dark:border-gray-700">
          <div className="bg-gray-100 dark:bg-gray-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No products found</h3>
          <p className="text-gray-500 dark:text-gray-400">{"We couldn't find anything matching your search. Try different keywords."}</p>
          <Button variant="link" onClick={() => { setSearchTerm(""); setSelectedCategory(null) }} className="mt-4 text-blue-600">
            Clear all filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map((product) => {
            const onSale = isOnSale(product)

            return (
              <div
                key={product.id}
                className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700/50 flex flex-col h-full overflow-hidden"
              >
                <Link href={`/products/${product.id}`} className="block relative w-full aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-900">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      unoptimized={true}
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-gray-300">
                      <Package className="h-12 w-12 opacity-50" />
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    {product.categoryName && (
                      <span className="px-3 py-1 bg-white/95 dark:bg-gray-900/90 backdrop-blur text-xs font-semibold text-gray-700 dark:text-gray-300 rounded-full shadow-sm">
                        {product.categoryName}
                      </span>
                    )}
                  </div>
                  <div className="absolute top-3 right-3 flex flex-col gap-2">
                    {onSale && (
                      <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full shadow-sm animate-pulse">
                        SALE
                      </span>
                    )}
                    {product.stock !== undefined && product.stock <= 5 && product.stock > 0 && (
                      <span className="px-3 py-1 bg-orange-500 text-white text-xs font-bold rounded-full shadow-sm">
                        Low Stock
                      </span>
                    )}
                  </div>

                  {/* Quick Add Overlay (Desktop) */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    {/* This could be a "Quick View" button in future */}
                  </div>
                </Link>

                <div className="p-5 flex flex-col flex-grow">
                  <Link href={`/products/${product.id}`}>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">
                    {product.description}
                  </div>

                  <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700/50 flex items-end justify-between gap-4">
                    <div className="flex flex-col">
                      {onSale ? (
                        <>
                          <span className="text-sm text-gray-400 line-through font-medium">
                            {currencyToShow || product.currency} {Number(product.price).toFixed(2)}
                          </span>
                          <span className="text-xl font-bold text-red-600">
                            {currencyToShow || product.currency} {Number(product.specialPrice).toFixed(2)}
                          </span>
                        </>
                      ) : (
                        <span className="text-xl font-bold text-gray-900 dark:text-white">
                          {currencyToShow || product.currency} {Number(product.price).toFixed(2)}
                        </span>
                      )}
                    </div>

                    <ButtonWithLoader
                      onClick={() => handleAddToCart(product)}
                      loading={addingToCart === product.id}
                      className={`rounded-full h-10 w-10 p-0 shadow-md ${showInventory && (product.stock ?? 0) <= 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                      disabled={showInventory && (product.stock ?? 0) <= 0}
                    >
                      {showInventory && (product.stock ?? 0) <= 0 ? (
                        <span className="text-[10px] font-bold">OUT</span>
                      ) : (
                        <ShoppingCart className="h-5 w-5 text-white" />
                      )}
                    </ButtonWithLoader>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}


