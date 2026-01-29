"use client"

import React, { useEffect, useState } from "react"
import { Dialog } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface ProductEditModalProps {
  open: boolean
  onClose: () => void
  onEdit: (id: string, formData: FormData) => Promise<void>
  product: any
  categories: any[]
  currency: string
  currencySymbol: string
}

export default function ProductEditModal({ 
  open, 
  onClose, 
  onEdit, 
  product, 
  categories, 
  currency, 
  currencySymbol 
}: ProductEditModalProps) {
  // Initialize with empty values first
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    previousPrice: "",
    specialPrice: "",
    specialEvent: "",
    specialActive: "false",
    sku: "",
    type: "physical",
    active: "true",
    mainCategoryId: "",
    subCategoryId: "",
    stock: ""
  })
  
  const [images, setImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [existingImages, setExistingImages] = useState<{id:number, url:string}[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [isLoaded, setIsLoaded] = useState(false)
  const [recommendedIds, setRecommendedIds] = useState<string[]>([])

  // Load product data when modal opens
  useEffect(() => {
    if (open && product) {
      console.log("Loading product for edit:", product)
      
      // Reset form with product data
      setForm({
        name: product.name || "",
        description: product.description || "",
        price: product.price?.toString() || "0",
        previousPrice: product.previousPrice?.toString() || "",
        specialPrice: product.specialPrice?.toString() || "",
        specialEvent: product.specialEvent || "",
        specialActive: product.specialActive ? "true" : "false",
        sku: product.sku || "",
        type: product.type || "physical",
        active: product.active !== false ? "true" : "false",
        mainCategoryId: product.mainCategoryId || "",
        subCategoryId: product.subCategoryId || "",
        stock: product.stock?.toString() || "0"
      })
      
      // Fetch existing images from backend (assume API: /api/admin/products/[id]/images)
      fetch(`/api/admin/products/${product.id}/images`).then(r => r.json()).then(imgs => {
        setExistingImages(imgs.map((img:any) => ({id: img.id, url: img.imageUrl})) || [])
      })
      setImages([])
      setImagePreviews([])
      setError("")
      setSaving(false)
      setIsLoaded(true)

      // Fetch all products and recommended products when modal opens
      // fetch("/api/admin/products?all=1").then(r => r.json()).then(setAllProducts)
      fetch(`/api/admin/products/${product.id}/recommended`).then(r => r.json()).then(ids => setRecommendedIds(ids.map((c:any) => c.id)))
    } else {
      setIsLoaded(false)
    }
  }, [open, product])

  // Handler for input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    console.log(`Changing ${name} to:`, value)
    
    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handler for textarea changes
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target
    console.log(`Changing ${name} to:`, value)
    
    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handler for select changes
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    console.log(`Changing ${name} to:`, value)
    
    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setImages(files)
    const previews = files.map((file) => {
      const reader = new FileReader()
      return new Promise<string>((resolve) => {
        reader.onloadend = () => resolve(reader.result as string)
        reader.readAsDataURL(file)
      })
    })
    Promise.all(previews).then(setImagePreviews)
  }

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx))
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleRemoveExistingImage = async (imgId: number) => {
    await fetch(`/api/admin/products/${product.id}/images/${imgId}`, { method: 'DELETE' })
    setExistingImages((prev) => prev.filter((img) => img.id !== imgId))
  }

  const handleMoveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return
    const newImages = [...images]
    const newPreviews = [...imagePreviews]
    newImages.splice(to, 0, newImages.splice(from, 1)[0])
    newPreviews.splice(to, 0, newPreviews.splice(from, 1)[0])
    setImages(newImages)
    setImagePreviews(newPreviews)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    
    try {
      // Validate required fields
      if (!form.name.trim()) {
        throw new Error("Product name is required")
      }
      if (!form.price || parseFloat(form.price) <= 0) {
        throw new Error("Valid price is required")
      }
      if (!form.stock || parseInt(form.stock) < 0) {
        throw new Error("Valid stock quantity is required")
      }

      // Create FormData object
      const formData = new FormData()
      
      // Append all form data
      formData.append('name', form.name.trim())
      formData.append('description', form.description || '')
      formData.append('price', form.price)
      formData.append('stock', form.stock)
      formData.append('active', form.active)
      formData.append('currency', currency)
      
      // Optional fields
      if (form.previousPrice) formData.append('previousPrice', form.previousPrice)
      if (form.specialPrice) formData.append('specialPrice', form.specialPrice)
      if (form.specialEvent) formData.append('specialEvent', form.specialEvent)
      formData.append('specialActive', form.specialActive)
      if (form.sku) formData.append('sku', form.sku)
      if (form.type) formData.append('type', form.type)
      if (form.mainCategoryId) formData.append('mainCategoryId', form.mainCategoryId)
      if (form.subCategoryId) formData.append('subCategoryId', form.subCategoryId)
      
      // Append all images to FormData
      images.forEach((img, idx) => formData.append('images', img))
      
      console.log("Submitting form data...")
      
      // Call the parent's onEdit function
      await onEdit(product.id, formData)

      // Save recommended categories
      await fetch(`/api/admin/products/${product.id}/recommended`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recommendedCategoryIds: recommendedIds })
      })
      
      // Success - close modal
      onClose()
      
    } catch (err: any) {
      console.error("Edit error:", err)
      setError(err.message || "Failed to update product")
    } finally {
      setSaving(false)
    }
  }

  if (!isLoaded && open) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <Dialog.Content>
          <Dialog.Title>Loading Product...</Dialog.Title>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        </Dialog.Content>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <Dialog.Content>
        <Dialog.Title className="text-xl font-semibold">
          Edit Product: {product?.name || "Product"}
        </Dialog.Title>
        <div className="text-gray-500 text-sm mb-2">Make changes to the product information</div>
        <div className="max-h-[70vh] overflow-y-auto pr-2">
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="font-medium text-lg">Basic Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter product name"
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    name="sku"
                    value={form.sku}
                    onChange={handleInputChange}
                    placeholder="Stock Keeping Unit"
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="price">Price ({currencySymbol}) *</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={handleInputChange}
                    required
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="previousPrice">Previous Price ({currencySymbol})</Label>
                  <Input
                    id="previousPrice"
                    name="previousPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.previousPrice}
                    onChange={handleInputChange}
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock Quantity *</Label>
                  <Input
                    id="stock"
                    name="stock"
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={handleInputChange}
                    required
                    className="w-full"
                  />
                </div>
                
                {/* Category Selection */}
                <div className="space-y-2">
                  <Label htmlFor="mainCategoryId">Main Category</Label>
                  <select
                    id="mainCategoryId"
                    name="mainCategoryId"
                    value={form.mainCategoryId}
                    onChange={handleSelectChange}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                    required
                  >
                    <option value="">Select a main category</option>
                    {categories.filter((cat) => !cat.parentId).map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="subCategoryId">Sub Category</Label>
                  <select
                    id="subCategoryId"
                    name="subCategoryId"
                    value={form.subCategoryId}
                    onChange={handleSelectChange}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {categories.filter((cat) => cat.parentId === form.mainCategoryId).map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleTextareaChange}
                  rows={3}
                  className="min-h-[100px] w-full"
                  placeholder="Enter product description"
                />
              </div>
            </div>

            {/* Special Offer */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="font-medium text-lg">Special Offer</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="specialActive">Special Offer Active</Label>
                  <select
                    id="specialActive"
                    name="specialActive"
                    value={form.specialActive}
                    onChange={handleSelectChange}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="specialPrice">Special Price ({currencySymbol})</Label>
                  <Input
                    id="specialPrice"
                    name="specialPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.specialPrice}
                    onChange={handleInputChange}
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="specialEvent">Special Event Name</Label>
                  <Input
                    id="specialEvent"
                    name="specialEvent"
                    value={form.specialEvent}
                    onChange={handleInputChange}
                    placeholder="e.g., Summer Sale, Black Friday"
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="font-medium text-lg">Status</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="active">Product Status</Label>
                  <select
                    id="active"
                    name="active"
                    value={form.active}
                    onChange={handleSelectChange}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="type">Product Type</Label>
                  <select
                    id="type"
                    name="type"
                    value={form.type}
                    onChange={handleSelectChange}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  >
                    <option value="physical">Physical</option>
                    <option value="digital">Digital</option>
                    <option value="service">Service</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Multiple Images Upload */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="font-medium text-lg">Product Images</h3>
              
              <div className="space-y-2">
                <Label>Upload New Images</Label>
                <Input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImagesChange}
                  className="w-full"
                />
                
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '8px 0' }}>
                  {imagePreviews.map((src, idx) => (
                    <div key={idx} style={{ position: 'relative' }}>
                      <img src={src} alt="Preview" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }} />
                      <Button type="button" size="sm" onClick={() => handleRemoveImage(idx)} style={{ position: 'absolute', top: 0, right: 0 }}>✕</Button>
                      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 2 }}>
                        <Button type="button" size="xs" onClick={() => handleMoveImage(idx, idx-1)} disabled={idx===0}>↑</Button>
                        <Button type="button" size="xs" onClick={() => handleMoveImage(idx, idx+1)} disabled={idx===imagePreviews.length-1}>↓</Button>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Existing Images */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '8px 0' }}>
                  {existingImages.map((img, idx) => (
                    <div key={img.id} style={{ position: 'relative' }}>
                      <img src={img.url} alt="Product" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }} />
                      <Button type="button" size="sm" onClick={() => handleRemoveExistingImage(img.id)} style={{ position: 'absolute', top: 0, right: 0 }}>✕</Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommended Categories */}
            <div className="space-y-2 border-t pt-4">
              <Label>Recommended Categories</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                {categories.map(cat => (
                  <label key={cat.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={recommendedIds.includes(cat.id)}
                      onChange={e => {
                        setRecommendedIds(ids => e.target.checked ? [...ids, cat.id] : ids.filter(id => id !== cat.id))
                      }}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="min-w-[120px] bg-blue-600 hover:bg-blue-700 text-white"
              >
                {saving ? (
                  <>
                    <span className="animate-spin mr-2">⟳</span>
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </div>
      </Dialog.Content>
    </Dialog>
  )
}