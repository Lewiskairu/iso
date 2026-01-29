import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getAssessmentsByUser, createAssessment } from "@/lib/db-helpers-assessments"
import { getAllIsoStandards } from "@/lib/db-helpers-assessments"

// GET /api/assessments - Get all assessments for current user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const assessments = await getAssessmentsByUser(session.user.id)

    return NextResponse.json({ assessments })
  } catch (error) {
    console.error("Error fetching assessments:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/assessments - Create a new assessment
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { isoStandardId, title } = body

    if (!isoStandardId) {
      return NextResponse.json(
        { error: "ISO Standard ID is required" },
        { status: 400 }
      )
    }

    const assessment = await createAssessment({
      userId: session.user.id,
      isoStandardId,
      title: title || undefined,
    })

    return NextResponse.json({ assessment }, { status: 201 })
  } catch (error) {
    console.error("Error creating assessment:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}


