"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import DisclaimerBanner from "@/components/DisclaimerBanner"
import type { IsoStandard } from "@/lib/db-helpers-assessments"

export default function NewAssessmentPage() {
  const router = useRouter()
  const [standards, setStandards] = useState<IsoStandard[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState("")
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  useEffect(() => {
    fetchStandards()
  }, [])

  async function fetchStandards() {
    try {
      const response = await fetch("/api/iso-standards")
      const data = await response.json()
      setStandards(data.standards || [])
    } catch (err) {
      console.error("Error fetching standards:", err)
      setError("Failed to load ISO standards")
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateAssessment(isoStandardId: string) {
    setCreating(true)
    setError("")

    try {
      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isoStandardId,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to create assessment")
      }

      // Redirect to assessment page
      router.push(`/assessments/${data.assessment.id}`)
    } catch (err: any) {
      setError(err.message || "Failed to create assessment")
      setCreating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/assessments" className="text-blue-600 hover:text-blue-700 mb-4 inline-block">
            ← Back to Assessments
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Start New Assessment</h1>
          <p className="text-gray-600 mt-2">Select an ISO standard to begin your self-assessment</p>
        </div>

        <DisclaimerBanner />

        {/* Terms and Conditions Checkbox */}
        <div className="mb-6 p-4 bg-gray-100 rounded border">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={e => setAcceptedTerms(e.target.checked)}
              className="accent-blue-600"
            />
            <span>
              I have read and agree to the{" "}
              <Link
                href="/terms/accept"
                target="_blank"
                className="underline text-blue-600"
              >
                Terms and Conditions
              </Link>
            </span>
          </label>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">Loading ISO standards...</p>
            </CardContent>
          </Card>
        ) : standards.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500 mb-4">No ISO standards available.</p>
              <p className="text-sm text-gray-400">
                Please contact an administrator to add ISO standards to the system.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {standards.map((standard) => (
              <Card key={standard.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle>{standard.code}</CardTitle>
                  <CardDescription>{standard.name}</CardDescription>
                </CardHeader>
                <CardContent>
                  {standard.description && (
                    <p className="text-sm text-gray-600 mb-4">{standard.description}</p>
                  )}
                  <Button
                    onClick={() => handleCreateAssessment(standard.id)}
                    disabled={creating || !acceptedTerms}
                    className="w-full"
                  >
                    {creating ? "Creating..." : "Start Assessment"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


