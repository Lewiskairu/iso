"use client"

import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CategoryDeleteButtonProps {
    categoryId: string
    categoryName: string
}

export default function CategoryDeleteButton({ categoryId, categoryName }: CategoryDeleteButtonProps) {
    const handleDelete = async () => {
        if (confirm(`Delete category "${categoryName}"? This will also delete all subcategories.`)) {
            try {
                const res = await fetch(`/api/admin/categories/${categoryId}`, { method: "DELETE" })
                if (res.ok) {
                    window.location.reload()
                } else {
                    alert("Failed to delete category")
                }
            } catch (err) {
                alert("Error deleting category")
            }
        }
    }

    return (
        <Button
            variant="outline"
            size="sm"
            className="text-red-600 hover:text-red-700"
            onClick={handleDelete}
        >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
        </Button>
    )
}
