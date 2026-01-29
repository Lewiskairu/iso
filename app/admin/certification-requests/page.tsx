"use client"

import { useState, useEffect } from "react"
import { format } from "date-fns"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { PageLoader } from "@/components/ui/loader"
import { useToast } from "@/components/ui/use-toast"
import { FileText } from "lucide-react"

interface CertificationRequest {
    id: string
    companyName: string
    contactName: string
    contactEmail: string
    contactPhone?: string
    companySize?: string
    currentStatus?: string
    requirements?: string
    status: string
    createdAt: string
}

export default function AdminCertificationRequestsPage() {
    const [requests, setRequests] = useState<CertificationRequest[]>([])
    const [loading, setLoading] = useState(true)
    const { toast } = useToast()

    useEffect(() => {
        fetchRequests()
    }, [])

    async function fetchRequests() {
        try {
            const response = await fetch("/api/admin/certification-requests")
            if (!response.ok) {
                throw new Error("Failed to fetch requests")
            }
            const data = await response.json()
            setRequests(data.requests)
        } catch (error) {
            console.error("Error:", error)
            toast({
                title: "Error",
                description: "Failed to load certification requests",
                variant: "destructive",
            })
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <PageLoader />

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Certification Requests</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Requests</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Company</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Size</TableHead>
                                <TableHead>Requirements</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {requests.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-16 text-muted-foreground">
                                        <div className="flex flex-col items-center justify-center space-y-3">
                                            <div className="bg-blue-50 p-4 rounded-full">
                                                <FileText className="h-8 w-8 text-blue-500" />
                                            </div>
                                            <div className="text-lg font-medium text-gray-900">No requests yet</div>
                                            <p className="max-w-xs text-sm text-gray-500">
                                                When companies request certification consultations, they will appear here.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                requests.map((req) => (
                                    <TableRow key={req.id}>
                                        <TableCell>
                                            {format(new Date(req.createdAt), "MMM d, yyyy")}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {req.companyName}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{req.contactName}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {req.contactEmail}
                                            </div>
                                            {req.contactPhone && (
                                                <div className="text-xs text-muted-foreground">
                                                    {req.contactPhone}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>{req.companySize || "-"}</TableCell>
                                        <TableCell className="max-w-xs truncate" title={req.requirements}>
                                            {req.requirements || "-"}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={req.status === "NEW" ? "default" : "secondary"}>
                                                {req.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Link href={`/admin/certification-requests/${req.id}`}>
                                                <Button variant="outline" size="sm">
                                                    View
                                                </Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
