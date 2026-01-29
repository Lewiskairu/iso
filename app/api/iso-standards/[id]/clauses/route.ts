import { NextRequest, NextResponse } from "next/server"
import { getClausesByIsoStandard } from "@/lib/db-helpers-assessments"
import { getQuestionsByClause } from "@/lib/db-helpers-assessments"

// GET /api/iso-standards/[id]/clauses - Get clauses and questions for an ISO standard
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const clauses = await getClausesByIsoStandard(params.id)

    // Get questions for each clause
    const clausesWithQuestions = await Promise.all(
      clauses.map(async (clause) => {
        const questions = await getQuestionsByClause(clause.id)
        return {
          ...clause,
          questions,
        }
      })
    )

    return NextResponse.json({ clauses: clausesWithQuestions })
  } catch (error) {
    console.error("Error fetching clauses:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}


