"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { ClauseForm } from "@/components/admin/ClauseForm"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function AdminClausesPage({
  params,
}: {
  params: { id: string }
}) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [clauses, setClauses] = useState<any[]>([])
  const [standard, setStandard] = useState<{ code?: string;[key: string]: any } | null>(null)
  const [selectedClause, setSelectedClause] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const [standardRes, clausesRes] = await Promise.all([
        fetch(`/api/admin/standards/${params.id}`),
        fetch(`/api/admin/standards/${params.id}/clauses`)
      ])
      const standardData = await standardRes.json()
      const clausesData = await clausesRes.json()
      setStandard(standardData)
      setClauses(clausesData)
      setLoading(false)
    }
    fetchData()
  }, [params.id])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/admin/standards" className="text-blue-600 hover:text-blue-700 mb-2 inline-block">
            ← Back to Standards
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Clauses for {standard?.code || "..."}
          </h1>
          <p className="text-gray-600 mt-2">Manage clauses and questions</p>
        </div>

        <div className="mb-4 flex justify-end">
          <Button onClick={() => setModalOpen(true)}>Add New Clause</Button>
        </div>

        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogContent>
            <DialogTitle>Add New Clause</DialogTitle>
            <ClauseForm
              onSubmit={async (values) => {
                try {
                  const res = await fetch(`/api/admin/standards/${params.id}/clauses`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      title: values.title,
                      description: values.description,
                      order_num: clauses.length + 1,
                      is_critical: false,
                    }),
                  })
                  if (!res.ok) throw new Error("Failed to create clause")
                  // Refresh clauses list
                  const newClause = await res.json()
                  setClauses([...clauses, newClause])
                  setModalOpen(false)
                } catch (err) {
                  alert("Error creating clause: " + err)
                }
              }}
            />
          </DialogContent>
        </Dialog>

        <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
          <DialogContent>
            <DialogTitle>Edit Clause</DialogTitle>
            <ClauseForm
              initialValues={selectedClause}
              onSubmit={async (values) => {
                try {
                  const res = await fetch(`/api/admin/clauses/${selectedClause.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      title: values.title,
                      description: values.description,
                      order_num: selectedClause.order_num,
                      is_critical: selectedClause.is_critical,
                    }),
                  })
                  if (!res.ok) throw new Error("Failed to update clause")
                  const updatedClause = await res.json()
                  setClauses(clauses.map(c => c.id === updatedClause.id ? updatedClause : c))
                  setEditModalOpen(false)
                } catch (err) {
                  alert("Error updating clause: " + err)
                }
              }}
            />
          </DialogContent>
        </Dialog>

        <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
          <DialogContent>
            <DialogTitle>Delete Clause</DialogTitle>
            <div>Are you sure you want to delete this clause?</div>
            <div className="mt-4 flex gap-2">
              <Button variant="destructive" onClick={async () => {
                try {
                  const res = await fetch(`/api/admin/clauses/${selectedClause.id}`, { method: "DELETE" })
                  if (!res.ok) throw new Error("Failed to delete clause")
                  setClauses(clauses.filter(c => c.id !== selectedClause.id))
                  setDeleteConfirmOpen(false)
                } catch (err) {
                  alert("Error deleting clause: " + err)
                }
              }}>Delete</Button>
              <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
            </div>
          </DialogContent>
        </Dialog>

        {loading ? (
          <div>Loading...</div>
        ) : clauses.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500 mb-4">No clauses found for this standard.</p>
              <Button onClick={() => setModalOpen(true)}>Create First Clause</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {clauses.map((clause: any) => (
              <Card key={clause.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>
                        Clause {clause.number}: {clause.title}
                      </CardTitle>
                      {clause.description && (
                        <CardDescription>{clause.description}</CardDescription>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      Weight: {clause.weight}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Link href={`/admin/clauses/${clause.id}/questions`}>
                      <Button variant="outline">Manage Questions</Button>
                    </Link>
                    <Button variant="outline" onClick={() => { setSelectedClause(clause); setEditModalOpen(true); }}>Edit Clause</Button>
                    <Button variant="outline" onClick={() => { setSelectedClause(clause); setDeleteConfirmOpen(true); }}>Delete</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


