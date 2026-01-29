"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import DisclaimerBanner from "@/components/DisclaimerBanner"
import QuestionRenderer from "@/components/questions/QuestionRenderer"
import { PageLoader } from "@/components/ui/loader"
import { useToast } from "@/components/ui/use-toast"
import type {
  Assessment,
  Clause,
  Question,
  Answer,
} from "@/lib/db-helpers-assessments"

interface ClauseWithQuestions extends Clause {
  questions: Question[]
}

interface PageProps {
  params: { id: string }
}

export default function AssessmentPage({ params }: PageProps) {
  const router = useRouter()
  const assessmentId = params.id
  const { toast } = useToast()

  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [clauses, setClauses] = useState<ClauseWithQuestions[]>([])
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [currentClauseIndex, setCurrentClauseIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchAssessmentData()
  }, [assessmentId])

  async function fetchAssessmentData() {
    try {
      // Fetch assessment details
      const assessmentRes = await fetch(`/api/assessments/${assessmentId}`)
      if (!assessmentRes.ok) {
        throw new Error("Failed to load assessment")
      }
      const assessmentData = await assessmentRes.json()
      setAssessment(assessmentData.assessment)

      // Fetch clauses and questions
      const clausesRes = await fetch(
        `/api/iso-standards/${assessmentData.assessment.isoStandardId}/clauses`
      )
      if (!clausesRes.ok) {
        throw new Error("Failed to load questions")
      }
      const clausesData = await clausesRes.json()
      setClauses(clausesData.clauses || [])

      // Load existing answers
      const answersRes = await fetch(`/api/assessments/${assessmentId}/answers`)
      if (answersRes.ok) {
        const answersData = await answersRes.json()
        const answersMap: Record<string, Answer> = {}
        answersData.answers.forEach((answer: Answer) => {
          answersMap[answer.questionId] = answer
        })
        setAnswers(answersMap)
      }
    } catch (err: any) {
      setError(err.message || "Failed to load assessment")
    } finally {
      setLoading(false)
    }
  }

  async function saveAnswer(questionId: string, value: string, textValue?: string) {
    setSaving(true)
    setError("")
    try {
      console.debug("Submitting answer", { questionId, value, textValue, assessmentId });
      const response = await fetch(`/api/assessments/${assessmentId}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId,
          value,
          textValue,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to save answer", errorText);
        throw new Error("Failed to save answer: " + errorText)
      }

      const data = await response.json()
      setAnswers((prev) => ({
        ...prev,
        [questionId]: data.answer,
      }))
      setLastSaved(new Date())
    } catch (err) {
      console.error("Error saving answer:", err)
      setError("Error saving answer: " + (err instanceof Error ? err.message : String(err)))
    } finally {
      setSaving(false)
    }
  }

  async function completeAssessment() {
    if (!confirm("Are you sure you want to complete this assessment? You can still edit it later.")) {
      return
    }

    try {
      const response = await fetch(`/api/assessments/${assessmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "COMPLETED",
          completedAt: new Date().toISOString(),
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to complete assessment")
      }

      toast({
        title: "Assessment Completed",
        description: "Redirecting to results...",
      })

      router.push(`/assessments/${assessmentId}/results`)
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Failed to complete assessment")
    }
  }

  async function submitAssessment() {
    setSaving(true)
    try {
      // Submit all answers
      for (const clause of clauses) {
        for (const question of clause.questions) {
          const answer = answers[question.id]
          if (answer && answer.value) {
            await fetch(`/api/assessments/${assessmentId}/answers`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ questionId: question.id, value: answer.value, textValue: answer.textValue })
            })
          }
        }
      }
      // Mark assessment as completed
      await fetch(`/api/assessments/${assessmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "COMPLETED", completedAt: new Date().toISOString() })
      })

      toast({
        title: "Assessment Submitted",
        description: "Your assessment has been submitted successfully.",
      })

      setTimeout(() => {
        router.push(`/assessments/${assessmentId}/results`)
        router.refresh()
      }, 1000)
    } catch (err) {
      setError("Error submitting assessment. Check console for details.")
      console.error("Assessment submission error:", err)
    } finally {
      setSaving(false)
    }
  }

  // Helper to check if all questions in a clause are answered
  function allQuestionsAnswered(clause: ClauseWithQuestions): boolean {
    return clause.questions.every(q => answers[q.id] && answers[q.id].value)
  }

  // Helper to check if all questions in all clauses are answered
  function allAssessmentQuestionsAnswered(): boolean {
    return clauses.every(clause => allQuestionsAnswered(clause))
  }

  if (loading) {
    return <PageLoader />
  }

  if (error || !assessment || clauses.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-red-600 mb-4">{error || "Assessment not found"}</p>
            <Link href="/assessments">
              <Button>Back to Assessments</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentClause = clauses[currentClauseIndex]
  const totalClauses = clauses.length
  const progress = ((currentClauseIndex + 1) / totalClauses) * 100

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/assessments"
            className="text-blue-600 hover:text-blue-700 mb-4 inline-block"
          >
            ← Back to Assessments
          </Link>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {assessment.title || `Assessment - ${assessmentId.slice(0, 8)}`}
              </h1>
              <p className="text-gray-600 mt-1">Clause {currentClause.number}: {currentClause.title}</p>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end gap-2 mb-1">
                {saving ? (
                  <span className="text-xs text-blue-600 animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-ping" />
                    Saving...
                  </span>
                ) : lastSaved ? (
                  <span className="text-xs text-green-600 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    Saved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-gray-500">
                {currentClauseIndex + 1} of {totalClauses} clauses
              </p>
              <div className="w-48 bg-gray-200 rounded-full h-2 mt-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <DisclaimerBanner />

        {/* Clause Navigation */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-2">
              {clauses.map((clause, index) => (
                <button
                  key={clause.id}
                  onClick={() => setCurrentClauseIndex(index)}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition ${index === currentClauseIndex
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                >
                  {clause.number}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Current Clause Questions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Clause {currentClause.number}: {currentClause.title}</CardTitle>
            {currentClause.description && (
              <CardDescription>{currentClause.description}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-8">
            {currentClause.questions.map((question, qIndex) => {
              const answer = answers[question.id]
              return (
                <div key={question.id} className="border-b pb-6 last:border-0">
                  <div className="mb-4">
                    <label className="block text-lg font-semibold text-gray-900 mb-2">
                      {qIndex + 1}. {question.text}
                      {question.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    {question.description && (
                      <p className="text-sm text-gray-600 mb-4">{question.description}</p>
                    )}
                  </div>
                  <QuestionRenderer
                    question={question}
                    value={answer?.value}
                    onChange={(value, textValue) => saveAnswer(question.id, value, textValue)}
                  />
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentClauseIndex(Math.max(0, currentClauseIndex - 1))}
            disabled={currentClauseIndex === 0}
          >
            Previous Clause
          </Button>
          {currentClauseIndex < totalClauses - 1 ? (
            <Button
              onClick={() => setCurrentClauseIndex(currentClauseIndex + 1)}
              disabled={!allQuestionsAnswered(currentClause)}
            >
              Next Clause
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button onClick={submitAssessment} disabled={saving || !allAssessmentQuestionsAnswered()}>
                {saving ? "Submitting..." : "Submit Assessment"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}



