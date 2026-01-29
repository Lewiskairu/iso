/**
 * Stripe Checkout Session Creation API
 * Creates a Stripe checkout session for cart items
 */

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2023-10-16",
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { items } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 })
    }

    // Fetch product details from database to ensure prices are current
    const { getAllProducts } = await import("@/lib/db-helpers-products")
    const allProducts = await getAllProducts()
    const productMap = new Map(allProducts.map((p) => [p.id, p]))

    // Build line items for Stripe
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = []

    for (const item of items) {
      const product = productMap.get(item.id)
      if (!product || !product.active) {
        return NextResponse.json(
          { error: `Product ${item.name} is no longer available` },
          { status: 400 }
        )
      }

      // Use current price from database (handle special prices)
      let price = product.price
      if (
        product.specialActive &&
        product.specialPrice &&
        (!product.specialStart || new Date(product.specialStart) <= new Date()) &&
        (!product.specialEnd || new Date(product.specialEnd) >= new Date())
      ) {
        price = product.specialPrice
      }

      lineItems.push({
        price_data: {
          currency: product.currency.toLowerCase() || "usd",
          product_data: {
            name: product.name,
            description: product.description.substring(0, 500), // Stripe limit
            images: product.imageUrl ? [product.imageUrl] : undefined,
            metadata: {
              productId: product.id, // Store product ID for webhook
            },
          },
          unit_amount: Math.round(price * 100), // Convert to cents
        },
        quantity: item.quantity || 1,
      })
    }

    // Calculate total
    const total = lineItems.reduce(
      (sum, item) =>
        sum +
        (typeof item.price_data?.unit_amount === "number"
          ? item.price_data.unit_amount * (item.quantity || 1)
          : 0),
      0
    )

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/cart`,
      customer_email: session.user.email || undefined,
      metadata: {
        userId: session.user.id,
      },
    })

    return NextResponse.json({ sessionId: checkoutSession.id, url: checkoutSession.url })
  } catch (error: any) {
    console.error("Error creating checkout session:", error)
    return NextResponse.json(
      { error: error.message || "Failed to create checkout session" },
      { status: 500 }
    )
  }
}

