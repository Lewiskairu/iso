import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getAllSiteSettings, setSiteSetting } from "@/lib/db-helpers-settings"

// GET - Get theme settings
export async function GET() {
  try {
    const settings = await getAllSiteSettings()
    
    // Return theme settings with defaults (Slate Blue palette - NO yellow/amber)
    const themeSettings = {
      primaryColor: settings.theme_primary_color || "#475569", // Slate Blue
      primaryHoverColor: settings.theme_primary_hover_color || "#334155", // Darker Slate
      primarySoftColor: settings.theme_primary_soft_color || "#F1F5F9", // Light Slate
      backgroundColor: settings.theme_background_color || "#FAFBFC", // Warm Off-White
      successColor: settings.theme_success_color || "#0F766E", // Professional Teal
      accentColor: settings.theme_accent_color || "#7C3AED", // Muted Purple (NOT yellow)
      errorColor: settings.theme_error_color || "#DC2626", // Red
    }
    
    return NextResponse.json({ theme: themeSettings })
  } catch (error) {
    console.error("Error fetching theme settings:", error)
    return NextResponse.json(
      { error: "Failed to fetch theme settings" },
      { status: 500 }
    )
  }
}

// PUT - Update theme settings (Admin only)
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
    const {
      primaryColor,
      primaryHoverColor,
      primarySoftColor,
      backgroundColor,
      successColor,
      accentColor,
      errorColor,
    } = body

    // Update each theme setting
    const updates = [
      { key: "theme_primary_color", value: primaryColor },
      { key: "theme_primary_hover_color", value: primaryHoverColor },
      { key: "theme_primary_soft_color", value: primarySoftColor },
      { key: "theme_background_color", value: backgroundColor },
      { key: "theme_success_color", value: successColor },
      { key: "theme_accent_color", value: accentColor },
      { key: "theme_error_color", value: errorColor },
    ]

    for (const update of updates) {
      if (update.value !== undefined) {
        await setSiteSetting(update.key, update.value || null)
      }
    }

    return NextResponse.json({ success: true, message: "Theme updated successfully" })
  } catch (error) {
    console.error("Error updating theme settings:", error)
    return NextResponse.json(
      { error: "Failed to update theme settings" },
      { status: 500 }
    )
  }
}

