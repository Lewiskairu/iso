import { NextRequest, NextResponse } from "next/server"
import { getAllSiteSettings } from '@/lib/db-helpers-settings'

export async function GET(req: NextRequest) {
  const settings = await getAllSiteSettings()
  return NextResponse.json({
    currency: settings.currency || 'USD',
    currencySymbol: settings.currency_symbol || '$',
  })
}
