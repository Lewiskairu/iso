"use client"

import React, { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"

export default function AssessmentResultsPage() {
  const { assessmentId } = useParams()
  const [assessment, setAssessment] = useState<any>(null)
  const [answers, setAnswers] = useState<any[]>([])
  const [clauses, setClauses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const a = await fetch(`/api/user/assessments/${assessmentId}`).then(res => res.json())
      setAssessment(a)
      const ans = await fetch(`/api/user/assessments/${assessmentId}/answers`).then(res => res.json())
      setAnswers(ans)
      const cs = await fetch(`/api/admin/standards/${a.standard_id}/clauses`).then(res => res.json())
      setClauses(cs)
      // Fetch score/results after completion
      if (a.submitted) {
        const result = await fetch(`/api/user/assessments/${assessmentId}/answers`, { method: "PUT" }).then(res => res.json())
        setAssessment((prev: any) => ({ ...prev, score: result.score, compliant_answers: result.compliant_answers, total_questions: result.total_questions }))
      }
      setLoading(false)
    }
    fetchData()
  }, [assessmentId])

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!assessment) return <div className="p-8 text-center text-red-600">Assessment not found.</div>

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Assessment Results</h1>
      <div className="mb-4">
        <span className="font-semibold">Score:</span> {assessment.score ?? "-"} <br />
        <span className="font-semibold">Maturity Level:</span> {assessment.maturity_level ?? "-"}
      </div>
      <h2 className="text-lg font-semibold mb-2">Clause Breakdown</h2>
      <ul className="mb-6">
        {clauses.map((c: any) => (
          <li key={c.id} className="mb-2">
            <span className="font-semibold">{c.title}:</span> {c.description}
            <ul className="ml-4">
              {answers.filter(a => a.question_id && a.question_id.startsWith(c.id)).map(a => (
                <li key={a.id}>
                  <span className="font-medium">Q:</span> {a.answer}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <Button onClick={() => window.print()}>Download/Print Report</Button>
    </div>
  )
}
