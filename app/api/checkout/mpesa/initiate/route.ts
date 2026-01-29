/**
 * M-Pesa Payment Initiation API
 * Initiates STK Push payment request
 */

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getMpesaService } from "@/lib/mpesa"
import { getAllProducts } from "@/lib/db-helpers-products"
import { generateId } from "@/lib/db-helpers"
import { query } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { items, phoneNumber } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 })
    }

    if (!phoneNumber) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 })
    }

    // Validate and format phone number (should be 254XXXXXXXXX)
    const formattedPhone = formatPhoneNumber(phoneNumber)
    if (!formattedPhone) {
      return NextResponse.json(
        { error: "Invalid phone number. Use format: 254712345678" },
        { status: 400 }
      )
    }

    // Fetch product details from database
    const allProducts = await getAllProducts()
    const productMap = new Map(allProducts.map((p) => [p.id, p]))

    // Calculate total
    let total = 0
    const orderItems: Array<{ productId: string; quantity: number; price: number }> = []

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

      const itemTotal = price * (item.quantity || 1)
      total += itemTotal

      orderItems.push({
        productId: product.id,
        quantity: item.quantity || 1,
        price,
      })
    }

    // Generate order reference
    const orderReference = `ISO-${Date.now()}-${session.user.id.slice(0, 8)}`

    // Get callback URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    const callbackUrl = `${baseUrl}/api/checkout/mpesa/callback`

    // Initiate M-Pesa STK Push
    const mpesaService = getMpesaService()
    const stkResponse = await mpesaService.initiateStkPush({
      phoneNumber: formattedPhone,
      amount: total,
      accountReference: orderReference,
      transactionDesc: `ISO Compliance Hub - ${items.length} item(s)`,
      callbackUrl,
    })

    // Store pending order in database
    const pendingOrderId = generateId()
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes from now

    await query(
      `INSERT INTO pending_orders (id, "checkoutRequestID", "merchantRequestID", "userId", "orderItems", total, currency, "phoneNumber", status, "expiresAt", "createdAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING', $9, $10)`,
      [
        pendingOrderId,
        stkResponse.CheckoutRequestID,
        stkResponse.MerchantRequestID,
        session.user.id,
        JSON.stringify(orderItems),
        total,
        "KES",
        formattedPhone,
        expiresAt,
        new Date(),
      ]
    )

    return NextResponse.json({
      success: true,
      checkoutRequestID: stkResponse.CheckoutRequestID,
      merchantRequestID: stkResponse.MerchantRequestID,
      customerMessage: stkResponse.CustomerMessage,
      orderReference,
    })
  } catch (error: any) {
    console.error("Error initiating M-Pesa payment:", error)
    return NextResponse.json(
      { error: error.message || "Failed to initiate payment" },
      { status: 500 }
    )
  }
}

/**
 * Format phone number to M-Pesa format (254XXXXXXXXX)
 */
function formatPhoneNumber(phone: string): string | null {
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, "")

  // Handle different formats
  if (digits.startsWith("254")) {
    // Already in correct format
    return digits.length === 12 ? digits : null
  } else if (digits.startsWith("0")) {
    // Kenyan format starting with 0
    return `254${digits.slice(1)}`
  } else if (digits.length === 9) {
    // 9 digits without prefix
    return `254${digits}`
  } else if (digits.length === 10 && digits.startsWith("7")) {
    // 10 digits starting with 7
    return `254${digits}`
  }

  return null
}

