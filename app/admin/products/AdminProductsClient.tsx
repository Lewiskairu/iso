"use client"

import { useState } from "react"
import ProductCreateModal from "@/components/admin/ProductCreateModal"
import ProductEditModal from "@/components/admin/ProductEditModal"
import { Button } from "@/components/ui/button"

interface AdminProductsClientProps {
  products: any[];
  categories: any[];
  currency: string;
  currencySymbol: string;
}

export default function AdminProductsClient({ products: initialProducts, categories, currency, currencySymbol }: AdminProductsClientProps) {
  const [products, setProducts] = useState(initialProducts)
  const [modalOpen, setModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [notification, setNotification] = useState("")

  const handleCreate = async (formData: FormData) => {
    try {
      const res = await fetch("/api/admin/products", { method: "POST", body: formData })
      if (!res.ok) throw new Error("Failed to create product")
      const created = await res.json()
      setProducts([created, ...products])
      setNotification("Product created successfully.")
      setTimeout(() => setNotification(""), 3000)
      setModalOpen(false)
    } catch (err: any) {
      setNotification(err.message || "Failed to create product")
      setTimeout(() => setNotification(""), 3000)
    }
  }

  const handleEdit = async (id: string, formData: FormData) => {
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "PUT", body: formData })
      if (!res.ok) throw new Error("Failed to update product")
      const updated = await res.json()
      setProducts(products.map((p) => (p.id === id ? updated : p)))
      setNotification("Product updated successfully.")
      setTimeout(() => setNotification(""), 3000)
      setEditModalOpen(false)
    } catch (err: any) {
      setNotification(err.message || "Failed to update product")
      setTimeout(() => setNotification(""), 3000)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product? This cannot be undone.")) return
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed to delete product")
      setProducts(products.filter((p) => p.id !== id))
      setNotification("Product deleted successfully.")
      setTimeout(() => setNotification(""), 3000)
    } catch (err: any) {
      setNotification(err.message || "Failed to delete product")
      setTimeout(() => setNotification(""), 3000)
    }
  }

  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = categoryFilter === "all" || product.mainCategoryId === categoryFilter
    return matchesSearch && matchesCategory
  })

  // Get parent categories for filter
  const parentCategories = categories.filter(c => !c.parentId)

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Products</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your product inventory, prices, and stock.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="bg-blue-600 hover:bg-blue-700">
          + Add New Product
        </Button>
      </div>

      {notification && (
        <div className="mb-6 p-4 rounded-md bg-green-50 border border-green-200 text-green-700 shadow-sm animate-fade-in-down">
          {notification}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Filters and Search */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-4 justify-between bg-gray-50 dark:bg-gray-800/50">
          <div className="relative w-full sm:w-64">
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search products..."
              className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-600 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 dark:text-white text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="w-full sm:w-48 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 dark:text-white text-sm"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {parentCategories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Product</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Price</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Stock</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product: any) => {
                  const mainCategory = categories.find((c: any) => c.id === product.mainCategoryId)
                  const subCategory = categories.find((c: any) => c.id === product.subCategoryId)
                  const hasSpecial = product.specialActive && product.specialPrice

                  return (
                    <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            {product.imageUrl ? (
                              <img className="h-10 w-10 rounded-md object-cover border border-gray-200 dark:border-gray-600" src={product.imageUrl} alt="" />
                            ) : (
                              <div className="h-10 w-10 rounded-md bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400">
                                <span className="text-xs">No Img</span>
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{product.name}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">{product.sku || 'No SKU'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">{mainCategory?.name || '-'}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{subCategory?.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">
                          <span className={hasSpecial ? 'text-red-600 font-bold' : ''}>
                            {currencySymbol}{hasSpecial ? Number(product.specialPrice).toFixed(2) : Number(product.price).toFixed(2)}
                          </span>
                        </div>
                        {hasSpecial && (
                          <div className="text-xs text-gray-500 line-through">
                            {currencySymbol}{Number(product.price).toFixed(2)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm ${product.stock < 10 ? 'text-red-600 font-medium' : 'text-gray-900 dark:text-white'}`}>
                          {product.stock} units
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.active
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                          }`}>
                          {product.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => { setEditingProduct(product); setEditModalOpen(true) }}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No products found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ProductCreateModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreate}
        categories={categories}
        currency={currency}
        currencySymbol={currencySymbol}
      />

      <ProductEditModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onEdit={handleEdit}
        product={editingProduct}
        categories={categories}
        currency={currency}
        currencySymbol={currencySymbol}
      />
    </div>
  )
}
