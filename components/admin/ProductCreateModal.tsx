"use client"

import React, { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface ProductCreateModalProps {
  open: boolean
  onClose: () => void
  onCreate: (formData: FormData) => Promise<void>
  categories: any[]
  currency: string
  currencySymbol: string
}

export default function ProductCreateModal({
  open,
  onClose,
  onCreate,
  categories,
  currency,
  currencySymbol
}: ProductCreateModalProps) {

  // Filter parent and sub categories
  const mainCategories = categories.filter((cat) => !cat.parentId)

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    previousPrice: "",
    specialPrice: "",
    specialEvent: "",
    specialActive: "false",
    specialStart: "",
    specialEnd: "",
    sku: "",
    type: "physical",
    active: "true",
    mainCategoryId: "",
    subCategoryId: "",
    stock: "0"
  })

  const [images, setImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  // Set default main category when modal opens or categories load
  useEffect(() => {
    if (open && mainCategories.length > 0 && !form.mainCategoryId) {
      setForm(prev => ({ ...prev, mainCategoryId: mainCategories[0].id }))
    }
  }, [open, mainCategories, form.mainCategoryId])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(prev => {
      const updates: any = { [name]: value }
      // Reset subcategory if main category changes
      if (name === "mainCategoryId") {
        updates.subCategoryId = ""
      }
      return { ...prev, ...updates }
    })
  }

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setImages(prev => [...prev, ...files])

      const newPreviews = files.map(file => URL.createObjectURL(file))
      setImagePreviews(prev => [...prev, ...newPreviews])
    }
  }

  const handleRemoveImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx))
    setImagePreviews(prev => prev.filter((_, i) => i !== idx))
  }

  const handleMoveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return
    const newImages = [...images]
    const newPreviews = [...imagePreviews]

    // Swap 
    const tempImg = newImages[from]; newImages[from] = newImages[to]; newImages[to] = tempImg;
    const tempPrev = newPreviews[from]; newPreviews[from] = newPreviews[to]; newPreviews[to] = tempPrev;

    setImages(newImages)
    setImagePreviews(newPreviews)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")

    try {
      // Validation
      if (!form.name.trim()) throw new Error("Product name is required")
      if (!form.price || parseFloat(form.price) < 0) throw new Error("Price must be a valid number")
      if (!form.stock || parseInt(form.stock) < 0) throw new Error("Stock must be valid")
      if (!form.mainCategoryId) throw new Error("Main category is required")

      const formData = new FormData()

      // Append basic fields
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value)
      })

      // Append images
      images.forEach(img => {
        formData.append('images', img)
      })

      await onCreate(formData)

      // Reset form on success
      setForm({
        name: "",
        description: "",
        price: "",
        previousPrice: "",
        specialPrice: "",
        specialEvent: "",
        specialActive: "false",
        specialStart: "",
        specialEnd: "",
        sku: "",
        type: "physical",
        active: "true",
        mainCategoryId: mainCategories[0]?.id || "",
        subCategoryId: "",
        stock: "0"
      })
      setImages([])
      setImagePreviews([])
      onClose()

    } catch (err: any) {
      setError(err.message || "Failed to create product")
    } finally {
      setSaving(false)
    }
  }

  // Get filtered subcategories based on selection
  const subCategories = categories.filter(cat => cat.parentId === form.mainCategoryId)

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <div className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogTitle>Add New Product</DialogTitle>
          <p className="text-sm text-gray-500 mb-4">Fill in the details to create a new product.</p>

          <div className="flex-1 overflow-y-auto pr-2">
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 border-b pb-2">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="name">Product Name *</Label>
                    <Input name="name" id="name" value={form.name} onChange={handleInputChange} required placeholder="e.g. ISO 9001 Guidelines" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input name="sku" id="sku" value={form.sku} onChange={handleInputChange} placeholder="Auto-generated if empty" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="type">Product Type</Label>
                    <select name="type" id="type" value={form.type} onChange={handleInputChange} className="w-full border rounded-md px-3 py-2 bg-transparent text-sm">
                      <option value="physical">Physical</option>
                      <option value="digital">Digital Download</option>
                      <option value="service">Service</option>
                    </select>
                  </div>

                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea name="description" id="description" value={form.description} onChange={handleInputChange} placeholder="Product details..." />
                  </div>
                </div>
              </div>

              {/* Pricing & Stock */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 border-b pb-2">Pricing & Inventory</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price ({currencySymbol}) *</Label>
                    <Input name="price" id="price" type="number" step="0.01" value={form.price} onChange={handleInputChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock Quantity *</Label>
                    <Input name="stock" id="stock" type="number" value={form.stock} onChange={handleInputChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="previousPrice">Previous Price ({currencySymbol})</Label>
                    <Input name="previousPrice" id="previousPrice" type="number" step="0.01" value={form.previousPrice} onChange={handleInputChange} />
                  </div>
                  <div className="space-y-2 flex items-center pt-8 space-x-2">
                    <input type="checkbox" id="active" checked={form.active === "true"} onChange={e => setForm({ ...form, active: e.target.checked ? "true" : "false" })} className="h-4 w-4 text-blue-600 rounded" />
                    <Label htmlFor="active" className="mb-0">Product Active (Visible)</Label>
                  </div>
                </div>
              </div>

              {/* Categories */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 border-b pb-2">Categorization</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mainCategoryId">Main Category *</Label>
                    <select name="mainCategoryId" id="mainCategoryId" value={form.mainCategoryId} onChange={handleInputChange} className="w-full border rounded-md px-3 py-2 bg-transparent text-sm" required>
                      <option value="">Select Category</option>
                      {mainCategories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subCategoryId">Sub Category</Label>
                    <select name="subCategoryId" id="subCategoryId" value={form.subCategoryId} onChange={handleInputChange} className="w-full border rounded-md px-3 py-2 bg-transparent text-sm">
                      <option value="">None</option>
                      {subCategories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Images */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 border-b pb-2">Images</h3>
                <div className="space-y-2">
                  <Input type="file" accept="image/*" multiple onChange={handleImagesChange} />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {imagePreviews.map((src, idx) => (
                      <div key={idx} className="relative group">
                        <img src={src} className="w-20 h-20 object-cover rounded shadow-sm" alt="Preview" />
                        <button type="button" onClick={() => handleRemoveImage(idx)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <button type="button" className="text-white text-xs px-1" onClick={() => handleMoveImage(idx, idx - 1)} disabled={idx === 0}>←</button>
                          <button type="button" className="text-white text-xs px-1" onClick={() => handleMoveImage(idx, idx + 1)} disabled={idx === imagePreviews.length - 1}>→</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {error && <div className="p-3 bg-red-50 text-red-600 rounded text-sm">{error}</div>}

              <div className="pt-4 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                  {saving ? "Creating..." : "Create Product"}
                </Button>
              </div>

            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
