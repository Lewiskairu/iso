/**
 * M-Pesa Payment Status Check API
 * Checks the status of an M-Pesa STK Push request
 */

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getMpesaService } from "@/lib/mpesa"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { checkoutRequestID } = body

    if (!checkoutRequestID) {
      return NextResponse.json({ error: "Checkout request ID is required" }, { status: 400 })
    }

    // Query M-Pesa for payment status
    const mpesaService = getMpesaService()
    const statusResponse = await mpesaService.queryStkPushStatus(checkoutRequestID)

    return NextResponse.json({
      success: true,
      status: statusResponse,
    })
  } catch (error: any) {
    console.error("Error checking M-Pesa status:", error)
    return NextResponse.json(
      { error: error.message || "Failed to check payment status" },
      { status: 500 }
    )
  }
}

