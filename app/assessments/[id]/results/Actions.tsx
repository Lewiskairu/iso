"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import PDFDownloadButton from "@/components/reports/PDFDownloadButton"

export default function AssessmentResultsActions({ assessmentId }: { assessmentId: string }) {
  return (
    <div className="flex gap-4 mt-4">
      <Button asChild>
        <Link href={`/assessments/${assessmentId}`}>Edit Assessment</Link>
      </Button>
      <PDFDownloadButton assessmentId={assessmentId} />
    </div>
  )
}
