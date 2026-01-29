"use client"

import React, { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export default function AssessmentPage() {
  const { assessmentId } = useParams()
  const router = useRouter()
  const [questions, setQuestions] = useState<any[]>([])
  const [answers, setAnswers] = useState<{ [key: string]: string }>({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchQuestions() {
      // Fetch questions for this assessment (customize endpoint as needed)
      const res = await fetch(`/api/user/assessments/${assessmentId}/questions`)
      if (res.ok) {
        const data = await res.json()
        setQuestions(data)
      }
      setLoading(false)
    }
    fetchQuestions()
  }, [assessmentId])

  const handleChange = (qid: string, value: string) => {
    setAnswers(prev => ({ ...prev, [qid]: value }))
  }

  const handleSubmit = async () => {
    // Submit all answers to backend
    for (const q of questions) {
      await fetch(`/api/user/assessments/${assessmentId}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question_id: q.id, answer: answers[q.id] || "" })
      })
    }
    // Confirm submission and get results
    const res = await fetch(`/api/user/assessments/${assessmentId}/answers`, { method: "PUT" })
    if (res.ok) {
      setResult(await res.json())
      setSubmitted(true)
    }
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (submitted && result) return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Assessment Results</h1>
      <div className="mb-4">
        <span className="font-semibold">Score:</span> {result.score}%<br />
        <span className="font-semibold">Compliant Answers:</span> {result.compliant_answers} / {result.total_questions}
      </div>
      <Button onClick={() => router.push(`/dashboard/assessments/${assessmentId}/results`)}>View Detailed Results</Button>
    </div>
  )

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Assessment</h1>
      <form onSubmit={e => { e.preventDefault(); handleSubmit() }}>
        {questions.map(q => (
          <div key={q.id} className="mb-4">
            <label className="block font-semibold mb-1">{q.text}</label>
            <input
              className="border rounded px-2 py-1 w-full"
              value={answers[q.id] || ""}
              onChange={e => handleChange(q.id, e.target.value)}
              required
            />
          </div>
        ))}
        <Button type="submit" className="mt-4">Confirm Submission</Button>
      </form>
    </div>
  )
}
