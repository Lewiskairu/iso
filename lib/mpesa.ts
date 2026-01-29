/**
 * M-Pesa (Safaricom Daraja API) Integration
 * Handles M-Pesa payment processing for Kenya
 */

interface MpesaConfig {
  consumerKey: string
  consumerSecret: string
  businessShortCode: string
  passkey: string
  environment: "sandbox" | "production"
}

interface MpesaStkPushRequest {
  phoneNumber: string // Format: 254712345678
  amount: number
  accountReference: string
  transactionDesc: string
  callbackUrl: string
}

interface MpesaStkPushResponse {
  MerchantRequestID: string
  CheckoutRequestID: string
  ResponseCode: string
  ResponseDescription: string
  CustomerMessage: string
}

class MpesaService {
  private config: MpesaConfig
  private accessToken: string | null = null
  private tokenExpiry: number = 0

  constructor(config: MpesaConfig) {
    this.config = config
  }

  /**
   * Get OAuth access token from Safaricom
   */
  async getAccessToken(): Promise<string> {
    // Check if token is still valid (expires in 1 hour)
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken
    }

    const baseUrl =
      this.config.environment === "sandbox"
        ? "https://sandbox.safaricom.co.ke"
        : "https://api.safaricom.co.ke"

    const auth = Buffer.from(`${this.config.consumerKey}:${this.config.consumerSecret}`).toString(
      "base64"
    )

    try {
      const response = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
        method: "GET",
        headers: {
          Authorization: `Basic ${auth}`,
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to get access token: ${response.statusText}`)
      }

      const data = await response.json()
      if (!data.access_token) {
        throw new Error("M-Pesa API response missing access_token")
      }
      this.accessToken = data.access_token
      this.tokenExpiry = Date.now() + (data.expires_in - 60) * 1000 // Refresh 1 min before expiry

      return data.access_token
    } catch (error) {
      console.error("Error getting M-Pesa access token:", error)
      throw error
    }
  }

  /**
   * Generate password for STK Push
   */
  private generatePassword(): string {
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, -3)
    const password = Buffer.from(
      `${this.config.businessShortCode}${this.config.passkey}${timestamp}`
    ).toString("base64")
    return password
  }

  /**
   * Initiate STK Push (Lipa na M-Pesa Online)
   */
  async initiateStkPush(request: MpesaStkPushRequest): Promise<MpesaStkPushResponse> {
    const accessToken = await this.getAccessToken()
    const baseUrl =
      this.config.environment === "sandbox"
        ? "https://sandbox.safaricom.co.ke"
        : "https://api.safaricom.co.ke"

    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, -3)

    const stkPushPayload = {
      BusinessShortCode: this.config.businessShortCode,
      Password: this.generatePassword(),
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(request.amount), // Amount in KES
      PartyA: request.phoneNumber,
      PartyB: this.config.businessShortCode,
      PhoneNumber: request.phoneNumber,
      CallBackURL: request.callbackUrl,
      AccountReference: request.accountReference,
      TransactionDesc: request.transactionDesc,
    }

    try {
      const response = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(stkPushPayload),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`STK Push failed: ${errorText}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error("Error initiating STK Push:", error)
      throw error
    }
  }

  /**
   * Query STK Push status
   */
  async queryStkPushStatus(checkoutRequestID: string): Promise<any> {
    const accessToken = await this.getAccessToken()
    const baseUrl =
      this.config.environment === "sandbox"
        ? "https://sandbox.safaricom.co.ke"
        : "https://api.safaricom.co.ke"

    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, -3)

    const queryPayload = {
      BusinessShortCode: this.config.businessShortCode,
      Password: this.generatePassword(),
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestID,
    }

    try {
      const response = await fetch(`${baseUrl}/mpesa/stkpushquery/v1/query`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(queryPayload),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`STK Query failed: ${errorText}`)
      }

      return await response.json()
    } catch (error) {
      console.error("Error querying STK Push status:", error)
      throw error
    }
  }
}

// Export singleton instance
let mpesaService: MpesaService | null = null

export function getMpesaService(): MpesaService {
  if (!mpesaService) {
    const config: MpesaConfig = {
      consumerKey: process.env.MPESA_CONSUMER_KEY || "",
      consumerSecret: process.env.MPESA_CONSUMER_SECRET || "",
      businessShortCode: process.env.MPESA_BUSINESS_SHORT_CODE || "",
      passkey: process.env.MPESA_PASSKEY || "",
      environment: (process.env.MPESA_ENVIRONMENT as "sandbox" | "production") || "sandbox",
    }

    if (!config.consumerKey || !config.consumerSecret) {
      throw new Error("M-Pesa credentials not configured")
    }

    mpesaService = new MpesaService(config)
  }

  return mpesaService
}

export type { MpesaStkPushRequest, MpesaStkPushResponse }

