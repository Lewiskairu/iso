/**
 * API Route to generate PDF report data
 * Returns assessment data needed for PDF generation
 */

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import {
  getAssessmentById,
  getAnswersByAssessment,
  getClausesByIsoStandard,
  getQuestionsByClause,
  getIsoStandardById,
} from "@/lib/db-helpers-assessments"
import { getUserById } from "@/lib/db-helpers"
import {
  calculateAssessmentScore,
  identifyStrengths,
  identifyGaps,
  generateRecommendations,
} from "@/lib/scoring"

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

    // Get all data needed for report
    const answers = await getAnswersByAssessment(params.id)
    const answersMap = new Map(answers.map((a) => [a.questionId, a]))

    const clauses = await getClausesByIsoStandard(assessment.isoStandardId)
    const questionsByClause = new Map<string, any[]>()

    for (const clause of clauses) {
      const questions = await getQuestionsByClause(clause.id)
      questionsByClause.set(clause.id, questions)
    }

    // Calculate scores
    const scoreResult = calculateAssessmentScore(clauses, questionsByClause, answersMap)
    const strengths = identifyStrengths(scoreResult.clauseScores)
    const gaps = identifyGaps(scoreResult.clauseScores)
    const recommendations = generateRecommendations(scoreResult.clauseScores, gaps)

    // Get ISO standard name
    const isoStandard = await getIsoStandardById(assessment.isoStandardId)
    const isoStandardName = isoStandard?.code || isoStandard?.name || "ISO Standard"

    // Get user info
    const user = await getUserById(assessment.userId)

    return NextResponse.json({
      assessment,
      scoreResult,
      strengths,
      gaps,
      recommendations,
      isoStandardName,
      userName: user?.name || user?.email || null,
    })
  } catch (error) {
    console.error("Error generating report data:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

