import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import CartClient from "@/components/cart/CartClient"
import { ShoppingCart } from "lucide-react"

export default async function CartPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/auth/signin")
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/products"
            className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-2 inline-block"
          >
            ← Back to Products
          </Link>
          <div className="flex items-center gap-3">
            <ShoppingCart className="h-8 w-8 text-gray-900 dark:text-white" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Shopping Cart</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Review your items before checkout</p>
            </div>
          </div>
        </div>

        <CartClient />
      </div>
    </div>
  )
}








