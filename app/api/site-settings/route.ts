import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getAllSiteSettings, getSiteSettingsByCategory, setSiteSetting, setMultipleSiteSettings } from "@/lib/db-helpers-settings"

// GET - Get all site settings
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const byCategory = searchParams.get("byCategory") === "true"

    if (byCategory) {
      const settingsByCategory = await getSiteSettingsByCategory()
      return NextResponse.json({ settingsByCategory })
    }

    const settings = await getAllSiteSettings()
    return NextResponse.json({ settings })
  } catch (error) {
    console.error("Error fetching site settings:", error)
    return NextResponse.json(
      { error: "Failed to fetch site settings" },
      { status: 500 }
    )
  }
}

// PUT - Update site settings (Admin only)
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as any

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { key, value, updates } = body

    // Support bulk updates
    if (updates && Array.isArray(updates)) {
      await setMultipleSiteSettings(updates)
      return NextResponse.json({ success: true, message: "Settings updated successfully" })
    }

    // Single update
    if (!key) {
      return NextResponse.json(
        { error: "Key is required" },
        { status: 400 }
      )
    }

    await setSiteSetting(key, value || null)

    return NextResponse.json({ success: true, message: "Setting updated successfully" })
  } catch (error) {
    console.error("Error updating site setting:", error)
    return NextResponse.json(
      { error: "Failed to update site setting" },
      { status: 500 }
    )
  }
}

