"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function AssessmentsPage() {
  const [standards, setStandards] = useState([])
  const [assessments, setAssessments] = useState([])

  useEffect(() => {
    fetch("/api/user/standards").then(res => res.json()).then(setStandards)
    fetch("/api/user/assessments").then(res => res.json()).then(setAssessments)
  }, [])

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">ISO Assessments</h1>
      <h2 className="text-lg font-semibold mb-2">Available Standards</h2>
      <ul className="mb-6">
        {standards.map((s: any) => (
          <li key={s.id} className="mb-2 flex justify-between items-center">
            <span>{s.name} (v{s.version})</span>
            <Button asChild>
              <Link href={`/dashboard/assessments/start?standardId=${s.id}`}>Start Assessment</Link>
            </Button>
          </li>
        ))}
      </ul>
      <h2 className="text-lg font-semibold mb-2">Your Assessments</h2>
      <ul>
        {assessments.map((a: any) => (
          <li key={a.id} className="mb-2 flex justify-between items-center">
            <span>
              {a.standard_id} | Status: {a.status} | Score: {a.score ?? "-"} | Maturity: {a.maturity_level ?? "-"}
            </span>
            <Button asChild>
              <Link href={`/dashboard/assessments/${a.id}`}>Continue</Link>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
