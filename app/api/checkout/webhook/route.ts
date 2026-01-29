/**
 * Stripe Webhook Handler
 * Handles Stripe webhook events (payment success, failure, etc.)
 */

import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { generateId } from "@/lib/db-helpers"
import { query } from "@/lib/db"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2023-10-16",
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get("stripe-signature")

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Missing signature or webhook secret" }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message)
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  try {
    // Handle the event
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session

      // Create order in database
      const userId = session.metadata?.userId
      if (!userId) {
        console.error("No userId in session metadata")
        return NextResponse.json({ error: "Missing user ID" }, { status: 400 })
      }

      const orderId = generateId()
      const now = new Date()

      // Get line items from Stripe
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
        expand: ["data.price.product"],
      })

      // Calculate total from line items
      const total = lineItems.data.reduce(
        (sum, item) => sum + (item.amount_total || 0),
        0
      )

      // Create order
      await query(
        `INSERT INTO orders (id, "userId", "stripePaymentId", total, currency, status, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, 'PAID', $6, $7)`,
        [
          orderId,
          userId,
          session.id,
          total / 100, // Convert from cents
          session.currency?.toUpperCase() || "USD",
          now,
          now,
        ]
      )

      // Create order items
      for (const item of lineItems.data) {
        const productId = (item.price?.product as Stripe.Product)?.metadata?.productId
        if (!productId) {
          console.warn("No productId in line item metadata, skipping")
          continue
        }

        const orderItemId = generateId()
        // Calculate unit price (total / quantity)
        const unitPrice = item.quantity && item.quantity > 0
          ? (item.amount_total || 0) / 100 / item.quantity
          : (item.amount_total || 0) / 100

        await query(
          `INSERT INTO order_items (id, "orderId", "productId", quantity, price)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            orderItemId,
            orderId,
            productId,
            item.quantity || 1,
            unitPrice,
          ]
        )
      }

      console.log(`Order ${orderId} created for user ${userId}`)
    } else if (event.type === "checkout.session.async_payment_failed") {
      const session = event.data.object as Stripe.Checkout.Session
      console.error(`Payment failed for session ${session.id}`)
      // You could update order status here if needed
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("Error processing webhook:", error)
    return NextResponse.json(
      { error: `Webhook handler failed: ${error.message}` },
      { status: 500 }
    )
  }
}

