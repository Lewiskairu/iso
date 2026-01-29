# M-Pesa Integration Setup Guide

This guide will help you set up M-Pesa (Safaricom Daraja API) payment integration for your ISO Compliance Hub.

## Prerequisites

1. **Safaricom Developer Account**
   - Sign up at [Safaricom Developer Portal](https://developer.safaricom.co.ke)
   - Create an app to get your Consumer Key and Consumer Secret

2. **Business Short Code**
   - You need a Safaricom Business Short Code (PayBill or Till Number)
   - For testing, you can use the sandbox test credentials

3. **Passkey**
   - Get your passkey from Safaricom (this is provided when you register your business)

## Environment Variables

Add these to your `.env.local` file:

```env
# M-Pesa Configuration
MPESA_CONSUMER_KEY=your_consumer_key_here
MPESA_CONSUMER_SECRET=your_consumer_secret_here
MPESA_BUSINESS_SHORT_CODE=your_business_short_code_here
MPESA_PASSKEY=your_passkey_here
MPESA_ENVIRONMENT=sandbox  # Use "sandbox" for testing, "production" for live
```

## Database Setup

Run the SQL script to create the pending orders table:

```bash
# For PostgreSQL
psql -d iso_compliance_hub -f sql/create-pending-orders.sql

# Or manually run the SQL in your database client
```

## Testing

### Sandbox Testing

1. Use the sandbox credentials from Safaricom Developer Portal
2. Test phone numbers:
   - 254708374149 (for testing)
   - Use the test credentials provided in the portal

### Test Flow

1. Add products to cart
2. Click "Pay with M-Pesa"
3. Enter a test phone number (254708374149 for sandbox)
4. You should receive an STK Push prompt
5. Enter test PIN: 0000 (for sandbox)
6. Payment should be processed

## Production Setup

1. **Switch to Production Environment**
   - Change `MPESA_ENVIRONMENT=production` in `.env.local`
   - Update all credentials with production values

2. **Configure Callback URL**
   - In Safaricom Developer Portal, set your callback URL:
   - `https://yourdomain.com/api/checkout/mpesa/callback`
   - This must be a publicly accessible HTTPS URL

3. **Security**
   - Never commit your production credentials to version control
   - Use environment variables or secure secret management
   - Enable HTTPS for your production site

## Phone Number Format

M-Pesa requires phone numbers in the format: `254XXXXXXXXX`
- The system automatically converts formats like:
  - `0712345678` → `254712345678`
  - `712345678` → `254712345678`
  - `254712345678` → `254712345678` (already correct)

## Troubleshooting

### Payment Not Received
- Check that your callback URL is publicly accessible
- Verify your credentials are correct
- Check server logs for errors

### Callback Not Working
- Ensure your callback URL is HTTPS (required for production)
- Check that the URL is accessible from the internet
- Verify the callback endpoint returns the correct format

### Access Token Issues
- Tokens expire after 1 hour
- The system automatically refreshes tokens
- Check your Consumer Key and Secret are correct

## Support

For M-Pesa API issues:
- [Safaricom Developer Portal](https://developer.safaricom.co.ke)
- [Daraja API Documentation](https://developer.safaricom.co.ke/docs)

