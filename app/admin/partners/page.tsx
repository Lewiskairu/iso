"use client"

import { useState, useEffect } from "react"

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState<any[]>([])
  const [name, setName] = useState("")
  const [url, setUrl] = useState("")
  const [logo, setLogo] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  async function fetchPartners() {
    const res = await fetch("/api/admin/partners")
    setPartners(await res.json())
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")
    const formData = new FormData()
    formData.append("name", name)
    formData.append("url", url)
    if (logo) formData.append("logo", logo)
    const res = await fetch("/api/admin/partners", { method: "POST", body: formData })
    if (res.ok) {
      setSuccess("Partner added!")
      setName("")
      setUrl("")
      setLogo(null)
      fetchPartners()
    } else {
      setError("Failed to add partner.")
    }
    setLoading(false)
  }

  // Fetch partners on mount
  useEffect(() => { fetchPartners() }, [])

  return (
    <div className="max-w-xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-4">Manage Partner Companies</h1>
      <form onSubmit={handleSubmit} className="space-y-4 border p-4 rounded bg-white">
        <div>
          <label className="block font-medium">Name</label>
          <input className="border rounded w-full px-2 py-1" value={name} onChange={e => setName(e.target.value)} required />
        </div>
        <div>
          <label className="block font-medium">URL <span className="text-gray-400">(optional)</span></label>
          <input className="border rounded w-full px-2 py-1" value={url} onChange={e => setUrl(e.target.value)} />
        </div>
        <div>
          <label className="block font-medium">Logo</label>
          <input type="file" accept="image/*" onChange={e => setLogo(e.target.files?.[0] || null)} required />
        </div>
        {error && <div className="text-red-600">{error}</div>}
        {success && <div className="text-green-600">{success}</div>}
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded" disabled={loading}>{loading ? "Uploading..." : "Add Partner"}</button>
      </form>
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2">Current Partners</h2>
        <div className="grid gap-4">
          {partners.map(p => (
            <div key={p.id} className="flex items-center gap-4 border p-2 rounded">
              <img src={p.logo_url} alt={p.name} className="h-12 w-12 object-contain bg-gray-100 rounded" />
              <div>
                <div className="font-bold">{p.name}</div>
                <a href={p.url} className="text-blue-600 underline" target="_blank" rel="noopener noreferrer">{p.url}</a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
