"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { QuestionForm } from "@/components/admin/QuestionForm"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function AdminQuestionsPage({ params }: { params: { id: string } }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [questions, setQuestions] = useState<any[]>([])
  const [clause, setClause] = useState<{ number?: string; title?: string;[key: string]: any } | null>(null)
  const [selectedQuestion, setSelectedQuestion] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const [clauseRes, questionsRes] = await Promise.all([
        fetch(`/api/admin/clauses/${params.id}`),
        fetch(`/api/admin/clauses/${params.id}/questions`)
      ])
      const clauseData = await clauseRes.json()
      const questionsData = await questionsRes.json()
      setClause(clauseData)
      setQuestions(questionsData)
      setLoading(false)
    }
    fetchData()
  }, [params.id])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/admin/standards" className="text-blue-600 hover:text-blue-700 mb-2 inline-block">
            ← Back to Clauses
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Questions for Clause {clause?.number}: {clause?.title}
          </h1>
          <p className="text-gray-600 mt-2">Manage assessment questions</p>
        </div>
        <div className="mb-4 flex justify-end">
          <Button onClick={() => setModalOpen(true)}>Add New Question</Button>
        </div>
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogContent>
            <DialogTitle>Add New Question</DialogTitle>
            <QuestionForm
              onSubmit={async (values) => {
                try {
                  const res = await fetch(`/api/admin/clauses/${params.id}/questions`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      text: values.text,
                      type: values.type,
                      options: [], // Add options if needed
                      requires_evidence: values.type === "evidence",
                      order_num: questions.length + 1,
                    }),
                  })
                  if (!res.ok) throw new Error("Failed to create question")
                  // Refresh questions list
                  const newQuestion = await res.json()
                  setQuestions([...questions, newQuestion])
                  setModalOpen(false)
                } catch (err) {
                  alert("Error creating question: " + err)
                }
              }}
            />
          </DialogContent>
        </Dialog>
        <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
          <DialogContent>
            <DialogTitle>Edit Question</DialogTitle>
            <QuestionForm
              initialValues={selectedQuestion}
              onSubmit={async (values) => {
                try {
                  const res = await fetch(`/api/admin/questions/${selectedQuestion.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      text: values.text,
                      type: values.type,
                      options: [], // Add options if needed
                      requires_evidence: values.type === "evidence",
                      order_num: selectedQuestion.order_num,
                      is_critical: selectedQuestion.is_critical,
                    }),
                  })
                  if (!res.ok) throw new Error("Failed to update question")
                  const updatedQuestion = await res.json()
                  setQuestions(questions.map(q => q.id === updatedQuestion.id ? updatedQuestion : q))
                  setEditModalOpen(false)
                } catch (err) {
                  alert("Error updating question: " + err)
                }
              }}
            />
          </DialogContent>
        </Dialog>
        <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
          <DialogContent>
            <DialogTitle>Delete Question</DialogTitle>
            <div>Are you sure you want to delete this question?</div>
            <div className="mt-4 flex gap-2">
              <Button variant="destructive" onClick={async () => {
                try {
                  const res = await fetch(`/api/admin/questions/${selectedQuestion.id}`, { method: "DELETE" })
                  if (!res.ok) throw new Error("Failed to delete question")
                  setQuestions(questions.filter(q => q.id !== selectedQuestion.id))
                  setDeleteConfirmOpen(false)
                } catch (err) {
                  alert("Error deleting question: " + err)
                }
              }}>Delete</Button>
              <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
            </div>
          </DialogContent>
        </Dialog>
        {loading ? (
          <div>Loading...</div>
        ) : questions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500 mb-4">No questions found for this clause.</p>
              <Button onClick={() => setModalOpen(true)}>Create First Question</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {questions.map((question: any) => (
              <Card key={question.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="mb-2">{question.text}</CardTitle>
                      {question.description && (
                        <CardDescription>{question.description}</CardDescription>
                      )}
                      <div className="flex gap-4 mt-2 text-sm text-gray-500">
                        <span>Type: {question.type}</span>
                        <span>Weight: {question.weight}</span>
                        {question.required && <span>Required</span>}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => { setSelectedQuestion(question); setEditModalOpen(true); }}>Edit Question</Button>
                    <Button variant="outline" onClick={() => { setSelectedQuestion(question); setDeleteConfirmOpen(true); }}>Delete</Button>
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


