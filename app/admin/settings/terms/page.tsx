"use client"

import React, { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Term {
  id: number;
  title: string;
  content: string;
  version: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminTermsPage() {
  const [terms, setTerms] = useState<Term[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Term | null>(null)
  const [form, setForm] = useState({
    title: "",
    content: "",
    version: "",
    is_active: true,
  })
  const [error, setError] = useState("")

  useEffect(() => {
    fetchTerms()
  }, [])

  const fetchTerms = async () => {
    setLoading(true)
    const res = await fetch("/api/admin/terms")
    const data = await res.json()
    setTerms(data)
    setLoading(false)
  }

  const handleEdit = (term: Term) => {
    setEditing(term)
    setForm({
      title: term.title,
      content: term.content,
      version: term.version,
      is_active: term.is_active,
    })
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this terms version?")) return
    await fetch(`/api/admin/terms/${id}`, { method: "DELETE" })
    fetchTerms()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    const method = editing ? "PUT" : "POST"
    const url = editing ? `/api/admin/terms/${editing.id}` : "/api/admin/terms"
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (!res.ok) {
      setError("Failed to save.")
      return
    }
    setShowForm(false)
    setEditing(null)
    setForm({ title: "", content: "", version: "", is_active: true })
    fetchTerms()
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Manage Terms & Conditions</h1>
      <Button onClick={() => { setShowForm(true); setEditing(null); setForm({ title: "", content: "", version: "", is_active: true }) }} className="mb-4">Add New Terms</Button>
      {loading ? <div>Loading...</div> : (
        <table className="w-full border mb-8">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2">Title</th>
              <th className="p-2">Version</th>
              <th className="p-2">Active</th>
              <th className="p-2">Created</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {terms.map(term => (
              <tr key={term.id} className="border-t">
                <td className="p-2">{term.title}</td>
                <td className="p-2">{term.version}</td>
                <td className="p-2">{term.is_active ? "Yes" : "No"}</td>
                <td className="p-2">{new Date(term.created_at).toLocaleString()}</td>
                <td className="p-2 flex gap-2">
                  <Button size="sm" onClick={() => handleEdit(term)}>Edit</Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(term.id)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border rounded p-4 max-w-xl mx-auto">
          <h2 className="text-lg font-semibold mb-2">{editing ? "Edit Terms" : "Add Terms"}</h2>
          <div className="mb-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>
          <div className="mb-2">
            <Label htmlFor="version">Version</Label>
            <Input id="version" value={form.version} onChange={e => setForm(f => ({ ...f, version: e.target.value }))} required />
          </div>
          <div className="mb-2">
            <Label htmlFor="content">Content</Label>
            <textarea id="content" value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} required rows={8} className="w-full border rounded p-2" />
          </div>
          <div className="mb-2 flex items-center gap-2">
            <Input id="is_active" type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
            <Label htmlFor="is_active">Active</Label>
          </div>
          {error && <div className="text-red-600 mb-2">{error}</div>}
          <div className="flex gap-2 mt-4">
            <Button type="submit">Save</Button>
            <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
          </div>
        </form>
      )}
    </div>
  )
}
