"use client"

import { useState } from "react"
import { useCart } from "@/components/cart/CartProvider"

export default function ProductAddToCartButton({ product }: { product: any }) {
  const { addItem } = useCart()
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    setAdding(true)
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      currency: product.currency,
      imageUrl: product.imageUrl,
      sku: product.sku,
    })
    setAdding(false)
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  return (
    <button
      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded mb-6 disabled:opacity-60"
      onClick={handleAdd}
      disabled={adding || added}
      type="button"
    >
      {added ? "Added!" : adding ? "Adding..." : "Add to Cart"}
    </button>
  )
}
