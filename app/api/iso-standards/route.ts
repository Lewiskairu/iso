import { NextRequest, NextResponse } from "next/server"
import { getAllIsoStandards } from "@/lib/db-helpers-assessments"

// GET /api/iso-standards - Get all active ISO standards
export async function GET(request: NextRequest) {
  try {
    const standards = await getAllIsoStandards()
    return NextResponse.json({ standards })
  } catch (error) {
    console.error("Error fetching ISO standards:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}


