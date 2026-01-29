"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import StandardCreateModal from "@/components/admin/StandardCreateModal"
import StandardEditModal from "@/components/admin/StandardEditModal"

interface AdminStandardsClientProps {
  standards: any[]
}

export default function AdminStandardsClient({ standards: initialStandards }: AdminStandardsClientProps) {
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedStandard, setSelectedStandard] = useState(null)
  const [standards, setStandards] = useState(initialStandards)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const handleCreate = async (form: any) => {
    setLoading(true)
    setError("")
    setSuccess("")
    try {
      const res = await fetch("/api/admin/standards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed to create standard")
      }
      const created = await res.json()
      setStandards((prev) => [created, ...prev])
      setSuccess("Standard created successfully!")
      setCreateModalOpen(false)
    } catch (err: any) {
      setError(err.message || "Failed to create standard")
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (id: string, form: any) => {
    setLoading(true)
    setError("")
    setSuccess("")
    try {
      const res = await fetch(`/api/admin/standards/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed to update standard")
      }
      const updated = await res.json()
      setStandards((prev) =>
        prev.map((s) => (s.id === id ? updated : s))
      )
      setSuccess("Standard updated successfully!")
      setEditModalOpen(false)
      setSelectedStandard(null)
    } catch (err: any) {
      setError(err.message || "Failed to update standard")
    } finally {
      setLoading(false)
    }
  }

  const handleDeactivate = async (standard: any) => {
    if (!confirm(`Are you sure you want to ${standard.active ? "deactivate" : "activate"} "${standard.name}"?`)) {
      return
    }
    setLoading(true)
    setError("")
    setSuccess("")
    try {
      const res = await fetch(`/api/admin/standards/${standard.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...standard,
          active: !standard.active,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed to update standard")
      }
      const updated = await res.json()
      setStandards((prev) =>
        prev.map((s) => (s.id === standard.id ? updated : s))
      )
      setSuccess(`Standard ${updated.active ? "activated" : "deactivated"} successfully!`)
    } catch (err: any) {
      setError(err.message || "Failed to update standard")
    } finally {
      setLoading(false)
    }
  }

  const openEditModal = (standard: any) => {
    setSelectedStandard(standard)
    setEditModalOpen(true)
    setError("")
    setSuccess("")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <Link href="/admin" className="text-blue-600 hover:text-blue-700 mb-2 inline-block">
              ← Back to Admin
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Manage ISO Standards</h1>
            <p className="text-gray-600 mt-2">Manage ISO standards, clauses, and questions</p>
          </div>
          <Button onClick={() => setCreateModalOpen(true)}>Add New Standard</Button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
            {success}
          </div>
        )}

        <StandardCreateModal
          open={createModalOpen}
          onClose={() => {
            setCreateModalOpen(false)
            setError("")
            setSuccess("")
          }}
          onCreate={handleCreate}
        />
        {selectedStandard && (
          <StandardEditModal
            standard={selectedStandard}
            open={editModalOpen}
            onClose={() => {
              setEditModalOpen(false)
              setSelectedStandard(null)
              setError("")
              setSuccess("")
            }}
            onSave={handleEdit}
          />
        )}
        <div className="grid gap-6">
          {standards.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-500 mb-4">No ISO standards found.</p>
                <Button onClick={() => setCreateModalOpen(true)}>Create First Standard</Button>
              </CardContent>
            </Card>
          ) : (
            standards.map((standard) => (
              <Card key={standard.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{standard.code}</CardTitle>
                      <CardDescription>{standard.name}</CardDescription>
                      {standard.description && (
                        <p className="text-sm text-gray-600 mt-2">{standard.description}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${standard.active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                          }`}
                      >
                        {standard.active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 flex-wrap">
                    <Link href={`/admin/standards/${standard.id}/clauses`}>
                      <Button variant="outline">Manage Clauses</Button>
                    </Link>
                    <Button
                      variant="outline"
                      onClick={() => openEditModal(standard)}
                      disabled={loading}
                    >
                      Edit Standard
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleDeactivate(standard)}
                      disabled={loading}
                      className={standard.active ? "text-orange-600 hover:text-orange-700" : "text-green-600 hover:text-green-700"}
                    >
                      {standard.active ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
