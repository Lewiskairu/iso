"use client"

import { useEffect, useState } from "react"

export default function AdminAboutUsPage() {
  const [form, setForm] = useState({
    tagline: "",
    vision: "",
    mission: "",
    services: [""],
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/admin/about-us").then(r => r.json()).then(data => {
      if (data) setForm({
        tagline: data.tagline || "",
        vision: data.vision || "",
        mission: data.mission || "",
        services: data.services ? JSON.parse(data.services) : [""]
      })
    })
  }, [])

  function handleChange(e: any) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  function handleServiceChange(idx: number, value: string) {
    setForm(f => {
      const services = [...f.services]
      services[idx] = value
      return { ...f, services }
    })
  }

  function addService() {
    setForm(f => ({ ...f, services: [...f.services, ""] }))
  }

  function removeService(idx: number) {
    setForm(f => ({ ...f, services: f.services.filter((_, i) => i !== idx) }))
  }

  async function handleSubmit(e: any) {
    e.preventDefault()
    setLoading(true)
    setSuccess("")
    setError("")
    const res = await fetch("/api/admin/about-us", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    })
    if (res.ok) setSuccess("Saved!")
    else setError("Failed to save.")
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto py-8 overflow-auto min-h-[80vh]">
      <h1 className="text-2xl font-bold mb-4">Manage About Us</h1>
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
        <div>
          <label className="block font-medium mb-1">Tagline</label>
          <input name="tagline" className="border rounded w-full px-2 py-1" value={form.tagline} onChange={handleChange} />
        </div>
        <div>
          <label className="block font-medium mb-1">Vision</label>
          <textarea name="vision" className="border rounded w-full px-2 py-1" value={form.vision} onChange={handleChange} rows={2} />
        </div>
        <div>
          <label className="block font-medium mb-1">Mission</label>
          <textarea name="mission" className="border rounded w-full px-2 py-1" value={form.mission} onChange={handleChange} rows={2} />
        </div>
        <div>
          <label className="block font-medium mb-1">Our Services</label>
          {form.services.map((service, idx) => (
            <div key={idx} className="flex gap-2 mb-2">
              <input className="border rounded w-full px-2 py-1" value={service} onChange={e => handleServiceChange(idx, e.target.value)} />
              <button type="button" className="text-red-600 px-2" onClick={() => removeService(idx)} disabled={form.services.length === 1}>Remove</button>
            </div>
          ))}
          <button type="button" className="bg-blue-600 text-white px-3 py-1 rounded mt-2" onClick={addService}>Add Service</button>
        </div>
        {success && <div className="text-green-600">{success}</div>}
        {error && <div className="text-red-600">{error}</div>}
        <button type="submit" className="bg-blue-700 text-white px-6 py-2 rounded font-bold" disabled={loading}>{loading ? "Saving..." : "Save"}</button>
      </form>
    </div>
  )
}
