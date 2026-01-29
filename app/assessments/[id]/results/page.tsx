import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import DisclaimerBanner from "@/components/DisclaimerBanner"
import { getAssessmentById, getAnswersByAssessment } from "@/lib/db-helpers-assessments"
import { getClausesByIsoStandard, getQuestionsByClause } from "@/lib/db-helpers-assessments"
import {
  calculateAssessmentScore,
  identifyStrengths,
  identifyGaps,
  generateRecommendations,
} from "@/lib/scoring"
import AssessmentResultsActions from "./Actions"
import { PieChart } from "@/components/analytics/PieChart"


export default async function AssessmentResultsPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/auth/signin")
  }

  const assessment = await getAssessmentById(params.id)

  if (!assessment) {
    redirect("/assessments")
  }

  if (assessment.userId !== session.user.id && session.user.role !== "ADMIN") {
    redirect("/assessments")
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

  // Calculate comprehensive scores using the scoring engine
  const scoreResult = calculateAssessmentScore(clauses, questionsByClause, answersMap)
  const strengths = identifyStrengths(scoreResult.clauseScores)
  const gaps = identifyGaps(scoreResult.clauseScores)
  const recommendations = generateRecommendations(scoreResult.clauseScores, gaps)

  // Use calculated scores or fallback to stored values
  const complianceScore = assessment.complianceScore ?? scoreResult.overallScore
  const maturityLevel = assessment.maturityLevel ?? scoreResult.maturityLevel

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/assessments"
            className="text-blue-600 hover:text-blue-700 mb-4 inline-block"
          >
            ← Back to Assessments
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Assessment Results</h1>
          <p className="text-gray-600 mt-2">
            {assessment.title || `Assessment ${assessment.id.slice(0, 8)}`}
          </p>
        </div>

        <DisclaimerBanner />

        {/* Score Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-blue-600">
                {complianceScore.toFixed(1)}%
              </div>
              <p className="text-sm text-gray-500 mt-2">Overall compliance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Maturity Level</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold text-purple-600">
                {maturityLevel}
              </div>
              <p className="text-sm text-gray-500 mt-2">Current maturity</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${assessment.status === "COMPLETED"
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-800"
                  }`}
              >
                {assessment.status}
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Visual Analytics */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <PieChart
            title="Compliance Distribution"
            data={scoreResult.clauseScores.map(cs => ({
              name: `Clause ${cs.clauseNumber}`,
              value: cs.score
            }))}
            dataKey="value"
            nameKey="name"
            height={400}
          />
          <Card>
            <CardHeader>
              <CardTitle>Completion Statistics</CardTitle>
              <CardDescription>Breakdown of answered vs. total questions</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center py-6">
              <div className="text-center">
                <div className="text-5xl font-bold text-blue-600 mb-2">{scoreResult.completionPercentage}%</div>
                <p className="text-gray-500">of questions answered</p>
                <p className="text-sm text-gray-400 mt-1">({scoreResult.answeredQuestions} out of {scoreResult.totalQuestions})</p>
              </div>
            </CardContent>
          </Card>
        </div>


        {/* Results Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Assessment Summary</CardTitle>
            <CardDescription>
              Detailed breakdown by clause with scores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {scoreResult.clauseScores.map((clauseScore) => {
                const scoreColor = clauseScore.score >= 75
                  ? "bg-green-600"
                  : clauseScore.score >= 50
                    ? "bg-yellow-600"
                    : "bg-red-600"

                return (
                  <div key={clauseScore.clauseId} className="border-b pb-4 last:border-0">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <h3 className="text-lg font-semibold">
                          Clause {clauseScore.clauseNumber}: {clauseScore.clauseTitle}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {clauseScore.answeredCount}/{clauseScore.questionCount} questions answered
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">
                          {clauseScore.score.toFixed(1)}%
                        </div>
                        <p className="text-xs text-gray-500">Score</p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`${scoreColor} h-3 rounded-full transition-all`}
                        style={{ width: `${Math.min(clauseScore.score, 100)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Strengths */}
        {strengths.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-green-700">Strengths</CardTitle>
              <CardDescription>
                Areas where you demonstrate strong compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {strengths.map((strength) => (
                  <div key={strength.clauseId} className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-2 h-2 bg-green-500 rounded-full mt-2" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">
                        Clause {strength.clauseNumber}: {strength.clauseTitle}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Score: {strength.score.toFixed(1)}% - Excellent compliance in this area
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Gaps & Recommendations */}
        {gaps.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-red-700">Areas for Improvement</CardTitle>
              <CardDescription>
                Priority recommendations to enhance compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {recommendations.map((rec, index) => {
                  const priorityColor = rec.priority === "High"
                    ? "bg-red-100 text-red-800 border-red-300"
                    : rec.priority === "Medium"
                      ? "bg-yellow-100 text-yellow-800 border-yellow-300"
                      : "bg-blue-100 text-blue-800 border-blue-300"

                  return (
                    <div key={index} className={`p-4 rounded-lg border ${priorityColor}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">
                            Clause {rec.clauseNumber}: {rec.clauseTitle}
                          </h4>
                          <span className={`inline-block mt-1 px-2 py-1 text-xs font-medium rounded ${rec.priority === "High"
                              ? "bg-red-200 text-red-900"
                              : rec.priority === "Medium"
                                ? "bg-yellow-200 text-yellow-900"
                                : "bg-blue-200 text-blue-900"
                            }`}>
                            {rec.priority} Priority
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">{rec.currentScore.toFixed(1)}%</div>
                          <p className="text-xs opacity-75">Current Score</p>
                        </div>
                      </div>
                      <p className="text-sm mt-2 opacity-90">{rec.recommendation}</p>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <AssessmentResultsActions assessmentId={params.id} />
      </div>
    </div>
  )
}


