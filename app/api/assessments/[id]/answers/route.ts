import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getAssessmentById, getAnswersByAssessment } from "@/lib/db-helpers-assessments"
import { createOrUpdateAnswer } from "@/lib/db-helpers-assessments"

// POST /api/assessments/[id]/answers - Save answer
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const assessment = await getAssessmentById(params.id)

    if (!assessment) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 })
    }

    if (assessment.userId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const { questionId, value, textValue, score } = body

    if (!questionId || value === undefined) {
      return NextResponse.json(
        { error: "questionId and value are required" },
        { status: 400 }
      )
    }

    const answer = await createOrUpdateAnswer({
      assessmentId: params.id,
      questionId,
      value: String(value),
      textValue: textValue || undefined,
      score: score || undefined,
    })

    return NextResponse.json({ answer }, { status: 200 })
  } catch (error) {
    console.error("Error saving answer:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/assessments/[id]/answers - Get all answers for an assessment
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const assessment = await getAssessmentById(params.id)

    if (!assessment) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 })
    }

    if (assessment.userId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { getAnswersByAssessment } = await import("@/lib/db-helpers-assessments")
    const answers = await getAnswersByAssessment(params.id)

    return NextResponse.json({ answers })
  } catch (error) {
    console.error("Error fetching answers:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

