"use client"

import React, { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSession } from "next-auth/react"
import DisclaimerBanner from "@/components/DisclaimerBanner"

export default function TermsAcceptPage() {
  const { data: session } = useSession();
  const [terms, setTerms] = useState<any>(null)
  const [checked, setChecked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/terms/latest")
      .then((res) => res.json())
      .then((data) => setTerms(data))
      .finally(() => setLoading(false))
  }, [])

  const handleAccept = async () => {
    setSubmitting(true)
    setError("")
    try {
      const userId = session?.user?.id;
      if (!userId) throw new Error("User not authenticated");
      const res = await fetch("/api/terms/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          termsId: terms.id,
        }),
      })
      if (!res.ok) throw new Error("Failed to accept terms")
      window.location.href = "/dashboard"
    } catch (err: any) {
      setError(err.message || "Failed to accept terms")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="p-8 text-center">Loading terms...</div>
  if (!terms) return <div className="p-8 text-center text-red-600">No terms found.</div>

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded shadow mt-10">
      <h1 className="text-2xl font-bold mb-4">{terms.title}</h1>
      <DisclaimerBanner />
      <div className="prose max-h-96 overflow-y-auto border p-4 mb-4" style={{ whiteSpace: 'pre-line' }}>
        {terms.content}
      </div>
      <div className="flex items-center mb-4">
        <Input id="accept" type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} />
        <Label htmlFor="accept" className="ml-2">I have read and agree to the Terms & Conditions</Label>
      </div>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <Button onClick={handleAccept} disabled={!checked || submitting} className="w-full">
        {submitting ? "Accepting..." : "Accept & Continue"}
      </Button>
    </div>
  )
}
