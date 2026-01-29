import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import {
  getAssessmentById,
  updateAssessment,
  getAnswersByAssessment,
  getClausesByIsoStandard,
  getQuestionsByClause,
} from "@/lib/db-helpers-assessments"
import {
  calculateAssessmentScore,
  identifyStrengths,
  identifyGaps,
  generateRecommendations,
} from "@/lib/scoring"

// GET /api/assessments/[id] - Get assessment by ID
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

    const answers = await getAnswersByAssessment(params.id)

    return NextResponse.json({ assessment, answers })
  } catch (error) {
    console.error("Error fetching assessment:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PATCH /api/assessments/[id] - Update assessment
export async function PATCH(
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

    // If status is being set to COMPLETED, calculate comprehensive complianceScore 
    if (body.status === "COMPLETED") {
      // Ensure completedAt is set
      if (!body.completedAt) {
        body.completedAt = new Date().toISOString();
      }
      const answers = await getAnswersByAssessment(params.id)
      const answersMap = new Map(answers.map((a) => [a.questionId, a]))

      // Get clauses and questions for scoring
      const clauses = await getClausesByIsoStandard(assessment.isoStandardId)
      const questionsByClause = new Map<string, any[]>()

      for (const clause of clauses) {
        const questions = await getQuestionsByClause(clause.id)
        questionsByClause.set(clause.id, questions)
      }

      // Calculate comprehensive score using the scoring engine
      const scoreResult = calculateAssessmentScore(clauses, questionsByClause, answersMap)

      body.complianceScore = scoreResult.overallScore
      body.maturityLevel = scoreResult.maturityLevel
    }

    await updateAssessment(params.id, body)

    const updated = await getAssessmentById(params.id)
    return NextResponse.json({ assessment: updated })
  } catch (error) {
    console.error("Error updating assessment:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}


