"use client"

import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface ExportButtonProps {
    data: any[]
    filename: string
    className?: string
}

export default function ExportButton({ data, filename, className = "" }: ExportButtonProps) {
    const exportToCSV = () => {
        if (data.length === 0) return

        // Get headers from first object
        const headers = Object.keys(data[0])
        const csvHeaders = headers.join(",")

        // Convert data to CSV rows
        const csvRows = data.map(row =>
            headers.map(header => {
                const value = row[header]
                // Handle values that might contain commas
                return typeof value === 'string' && value.includes(',')
                    ? `"${value}"`
                    : value
            }).join(",")
        )

        // Combine headers and rows
        const csvContent = [csvHeaders, ...csvRows].join("\n")

        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement("a")
        const url = URL.createObjectURL(blob)

        link.setAttribute("href", url)
        link.setAttribute("download", `${filename}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    const exportToPDF = async () => {
        // For PDF export, we'll use the browser's print functionality
        // This is a simple, cross-browser compatible solution
        window.print()
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className={className}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={exportToCSV}>
                    Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={exportToPDF}>
                    Export as PDF
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
