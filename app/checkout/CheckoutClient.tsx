"use client"

import { useEffect, useState } from "react"
import { useCart } from "@/components/cart/CartProvider"
import MpesaCheckout from "@/components/checkout/MpesaCheckout"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingBag, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function CheckoutClient() {
    const { items, getTotal, clearCart } = useCart()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [currencySymbol, setCurrencySymbol] = useState("KES")

    useEffect(() => {
        setMounted(true)
        // Here you might fetch currency settings if dynamic
    }, [])

    if (!mounted) return null

    if (items.length === 0) {
        return (
            <div className="container mx-auto px-4 py-8">
                <Card>
                    <CardContent className="py-16 text-center">
                        <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
                        <Link href="/products">
                            <Button>Browse Products</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        )
    }

    const handleSuccess = () => {
        clearCart()
        router.push("/checkout/success")
    }

    const handleCancel = () => {
        // Optional: handle cancellation logic
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-6">
                <Link
                    href="/cart"
                    className="flex items-center text-sm text-gray-600 hover:text-gray-900"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Cart
                </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Order Summary */}
                <div>
                    <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                    <Card>
                        <CardContent className="p-6 divide-y">
                            {items.map((item) => (
                                <div key={item.id} className="py-3 flex justify-between">
                                    <div>
                                        <p className="font-medium">{item.name}</p>
                                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                    </div>
                                    <p className="font-medium">
                                        {currencySymbol} {(item.price * item.quantity).toFixed(2)}
                                    </p>
                                </div>
                            ))}
                            <div className="pt-4 mt-4 flex justify-between font-bold text-lg">
                                <span>Total</span>
                                <span>
                                    {currencySymbol} {getTotal().toFixed(2)}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Payment Form */}
                <div>
                    <h2 className="text-xl font-semibold mb-4">Payment Details</h2>
                    <MpesaCheckout
                        items={items}
                        total={getTotal()}
                        currencySymbol={currencySymbol}
                        onSuccess={handleSuccess}
                        onCancel={handleCancel}
                    />
                </div>
            </div>
        </div>
    )
}
