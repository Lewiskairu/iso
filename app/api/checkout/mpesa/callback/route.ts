/**
 * M-Pesa Callback/Webhook Handler
 * Receives payment confirmation from Safaricom
 */

import { NextRequest, NextResponse } from "next/server"
import { generateId } from "@/lib/db-helpers"
import { query } from "@/lib/db"

interface MpesaCallbackBody {
  Body: {
    stkCallback: {
      MerchantRequestID: string
      CheckoutRequestID: string
      ResultCode: number
      ResultDesc: string
      CallbackMetadata?: {
        Item: Array<{
          Name: string
          Value: string | number
        }>
      }
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: MpesaCallbackBody = await request.json()

    const stkCallback = body.Body?.stkCallback
    if (!stkCallback) {
      return NextResponse.json({ error: "Invalid callback format" }, { status: 400 })
    }

    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } =
      stkCallback

    // ResultCode 0 means success
    if (ResultCode === 0 && CallbackMetadata) {
      // Extract payment details
      const metadata = CallbackMetadata.Item.reduce(
        (acc, item) => {
          acc[item.Name] = item.Value
          return acc
        },
        {} as Record<string, string | number>
      )

      const mpesaReceiptNumber = metadata.MpesaReceiptNumber as string
      const amount = metadata.Amount as number
      const phoneNumber = metadata.PhoneNumber as string

      // Find pending order by CheckoutRequestID
      const pendingOrderResult = await query(
        `SELECT * FROM pending_orders WHERE "checkoutRequestID" = $1 AND status = 'PENDING'`,
        [CheckoutRequestID]
      )

      if (!pendingOrderResult || pendingOrderResult.length === 0) {
        console.error("Pending order not found for CheckoutRequestID:", CheckoutRequestID)
        return NextResponse.json({
          ResultCode: 0,
          ResultDesc: "Accepted - Order not found",
        })
      }

      const pendingOrder = pendingOrderResult[0]

      // Verify amount matches
      if (Math.abs(parseFloat(pendingOrder.total) - amount) > 0.01) {
        console.error("Amount mismatch:", {
          expected: pendingOrder.total,
          received: amount,
        })
        // Update pending order status to failed
        await query(
          `UPDATE pending_orders SET status = 'FAILED' WHERE id = $1`,
          [pendingOrder.id]
        )
        return NextResponse.json({
          ResultCode: 0,
          ResultDesc: "Accepted - Amount mismatch",
        })
      }

      // Create order from pending order
      const orderId = await createOrderFromMpesaPayment(
        pendingOrder.userId,
        JSON.parse(pendingOrder.orderItems),
        mpesaReceiptNumber,
        parseFloat(pendingOrder.total),
        pendingOrder.currency || "KES"
      )

      // Update pending order status
      await query(
        `UPDATE pending_orders SET status = 'COMPLETED' WHERE id = $1`,
        [pendingOrder.id]
      )

      console.log("M-Pesa payment successful:", {
        orderId,
        MerchantRequestID,
        CheckoutRequestID,
        mpesaReceiptNumber,
        amount,
        phoneNumber,
      })

      return NextResponse.json({
        ResultCode: 0,
        ResultDesc: "Accepted",
      })
    } else {
      // Payment failed or was cancelled
      console.log("M-Pesa payment failed:", {
        MerchantRequestID,
        CheckoutRequestID,
        ResultCode,
        ResultDesc,
      })

      // Update pending order status to failed
      await query(
        `UPDATE pending_orders SET status = 'FAILED' WHERE "checkoutRequestID" = $1`,
        [CheckoutRequestID]
      )

      return NextResponse.json({
        ResultCode: ResultCode,
        ResultDesc: "Accepted", // Always return accepted to acknowledge receipt
      })
    }
  } catch (error: any) {
    console.error("Error processing M-Pesa callback:", error)
    return NextResponse.json(
      {
        ResultCode: 1,
        ResultDesc: "Error processing callback",
      },
      { status: 500 }
    )
  }
}

/**
 * Create order from M-Pesa payment confirmation
 * This should be called after receiving successful callback
 */
async function createOrderFromMpesaPayment(
  userId: string,
  orderItems: Array<{ productId: string; quantity: number; price: number }>,
  mpesaReceiptNumber: string,
  total: number,
  currency: string = "KES"
) {
  const orderId = generateId()
  const now = new Date()

  // Create order
  await query(
    `INSERT INTO orders (id, "userId", "stripePaymentId", total, currency, status, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, 'PAID', $6, $7)`,
    [orderId, userId, mpesaReceiptNumber, total, currency, now, now]
  )

  // Create order items
  for (const item of orderItems) {
    const orderItemId = generateId()
    await query(
      `INSERT INTO order_items (id, "orderId", "productId", quantity, price)
       VALUES ($1, $2, $3, $4, $5)`,
      [orderItemId, orderId, item.productId, item.quantity, item.price]
    )
  }

  return orderId
}

