"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ButtonWithLoader } from "@/components/ui/button-with-loader"
import { Phone, Loader2 } from "lucide-react"

interface MpesaCheckoutProps {
  items: Array<{
    id: string
    name: string
    price: number
    quantity: number
  }>
  total: number
  currencySymbol?: string
  onSuccess?: () => void
  onCancel?: () => void
}

export default function MpesaCheckout({
  items,
  total,
  currencySymbol = "KES",
  onSuccess,
  onCancel,
}: MpesaCheckoutProps) {
  const [phoneNumber, setPhoneNumber] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checkoutRequestID, setCheckoutRequestID] = useState<string | null>(null)
  const [checkingStatus, setCheckingStatus] = useState(false)

  const handleInitiatePayment = async () => {
    if (!phoneNumber.trim()) {
      setError("Please enter your M-Pesa phone number")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/checkout/mpesa/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          phoneNumber: phoneNumber.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to initiate payment")
      }

      setCheckoutRequestID(data.checkoutRequestID)

      // Start polling for payment status
      pollPaymentStatus(data.checkoutRequestID)
    } catch (err: any) {
      setError(err.message || "Failed to initiate payment. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const pollPaymentStatus = async (requestID: string) => {
    setCheckingStatus(true)
    let attempts = 0
    const maxAttempts = 60 // Poll for up to 5 minutes (5 second intervals)

    const interval = setInterval(async () => {
      attempts++

      try {
        const response = await fetch("/api/checkout/mpesa/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ checkoutRequestID: requestID }),
        })

        const data = await response.json()

        if (data.status?.ResultCode === 0) {
          // Payment successful
          clearInterval(interval)
          setCheckingStatus(false)
          if (onSuccess) {
            onSuccess()
          } else {
            window.location.href = "/checkout/success"
          }
        } else if (data.status?.ResultCode && data.status.ResultCode !== 1032) {
          // Payment failed (1032 is "Request processing" - keep polling)
          clearInterval(interval)
          setCheckingStatus(false)
          setError(data.status.ResultDesc || "Payment failed or was cancelled")
        } else if (attempts >= maxAttempts) {
          // Timeout
          clearInterval(interval)
          setCheckingStatus(false)
          setError("Payment request timed out. Please try again.")
        }
      } catch (err) {
        console.error("Error checking payment status:", err)
        if (attempts >= maxAttempts) {
          clearInterval(interval)
          setCheckingStatus(false)
        }
      }
    }, 5000) // Check every 5 seconds
  }

  if (checkoutRequestID) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Payment in Progress</CardTitle>
          <CardDescription>
            Please complete the payment on your phone. We&apos;re checking the status...
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          </div>
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            Check your phone and enter your M-Pesa PIN when prompted.
          </p>
          {checkingStatus && (
            <p className="text-center text-xs text-gray-500">
              Waiting for payment confirmation...
            </p>
          )}
          <Button variant="outline" className="w-full" onClick={onCancel}>
            Cancel
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>M-Pesa Payment</CardTitle>
        <CardDescription>
          Enter your M-Pesa phone number to receive a payment request
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            M-Pesa Phone Number
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="phone"
              type="tel"
              placeholder="254712345678 or 0712345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="pl-10"
              disabled={loading}
            />
          </div>
          <p className="text-xs text-gray-500">
            Format: 254712345678 or 0712345678 (without +)
          </p>
        </div>

        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total Amount</span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {currencySymbol} {total.toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-gray-500">
            You will receive an M-Pesa prompt on your phone
          </p>
        </div>

        <div className="flex gap-2">
          <ButtonWithLoader
            onClick={handleInitiatePayment}
            loading={loading}
            loadingText="Initiating payment..."
            className="flex-1"
            size="lg"
          >
            Pay with M-Pesa
          </ButtonWithLoader>
          {onCancel && (
            <Button variant="outline" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

