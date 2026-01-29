"use client"

import React, { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface StandardEditModalProps {
  standard: any
  open: boolean
  onClose: () => void
  onSave: (id: string, formData: any) => Promise<void>
}

export default function StandardEditModal({ standard, open, onClose, onSave }: StandardEditModalProps) {
  const [form, setForm] = useState({
    code: "",
    name: "",
    description: "",
    year: new Date().getFullYear(),
    active: true,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (standard && open) {
      setForm({
        code: standard.code || "",
        name: standard.name || "",
        description: standard.description || "",
        year: standard.year || new Date().getFullYear(),
        active: standard.active !== false,
      })
      setError("")
    }
  }, [standard, open])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : (type === "number" ? parseInt(value) || value : value)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      await onSave(standard.id, form)
      onClose()
    } catch (err: any) {
      setError(err.message || "Failed to update standard")
    } finally {
      setSaving(false)
    }
  }

  if (!standard) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogTitle>Edit ISO Standard</DialogTitle>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label htmlFor="code">Code *</Label>
            <Input
              name="code"
              value={form.code}
              onChange={handleChange}
              required
              placeholder="e.g., ISO 9001"
            />
          </div>
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="e.g., Quality Management Systems"
            />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Brief description of the standard"
            />
          </div>
          <div>
            <Label htmlFor="year">Year *</Label>
            <Input
              name="year"
              type="number"
              value={form.year}
              onChange={handleChange}
              required
              min="2000"
              max="2100"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="active"
              id="active"
              checked={form.active}
              onChange={handleChange}
              className="w-4 h-4"
            />
            <Label htmlFor="active" className="cursor-pointer">Active (visible to users)</Label>
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

