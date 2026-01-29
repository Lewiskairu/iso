"use client"

import React, { useState, useEffect } from "react"
import { PDFDownloadLink } from "@react-pdf/renderer"
import { Button } from "@/components/ui/button"
import AssessmentPDFReport from "./AssessmentPDFReport"
import type {
  Assessment,
} from "@/lib/db-helpers-assessments"
import type {
  AssessmentScoreResult,
  ClauseScore,
  Recommendation,
} from "@/lib/scoring"

interface PDFDownloadButtonProps {
  assessmentId: string
}

export default function PDFDownloadButton({ assessmentId }: PDFDownloadButtonProps) {
  const [reportData, setReportData] = useState<{
    assessment: Assessment
    scoreResult: AssessmentScoreResult
    strengths: ClauseScore[]
    gaps: ClauseScore[]
    recommendations: Recommendation[]
    isoStandardName: string
    userName: string | null
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchReportData() {
      try {
        const response = await fetch(`/api/assessments/${assessmentId}/report`)
        if (!response.ok) {
          throw new Error("Failed to fetch report data")
        }
        const data = await response.json()
        setReportData(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load report data")
      } finally {
        setLoading(false)
      }
    }

    fetchReportData()
  }, [assessmentId])

  if (loading) {
    return (
      <Button variant="outline" disabled>
        Loading...
      </Button>
    )
  }

  if (error || !reportData) {
    return (
      <Button variant="outline" disabled>
        Error loading report
      </Button>
    )
  }

  const fileName = `ISO_Assessment_${assessmentId.slice(0, 8)}_${new Date().toISOString().split("T")[0]}.pdf`

  return (
    <PDFDownloadLink
      document={
        <AssessmentPDFReport
          assessment={reportData.assessment}
          scoreResult={reportData.scoreResult}
          strengths={reportData.strengths}
          gaps={reportData.gaps}
          recommendations={reportData.recommendations}
          isoStandardName={reportData.isoStandardName}
          userName={reportData.userName}
        />
      }
      fileName={fileName}
    >
      {((({ loading: pdfLoading }: any) => (
        <Button variant="outline" disabled={pdfLoading}>
          {pdfLoading ? "Generating PDF..." : "Download PDF Report"}
        </Button>
      )) as any)}
    </PDFDownloadLink>
  )
}

