"use client"

import { useState, useEffect } from "react"
import { format } from "date-fns"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageLoader } from "@/components/ui/loader"
import { useToast } from "@/components/ui/use-toast"
import { ArrowLeft, FileText, Download } from "lucide-react"

interface Document {
    type: string
    name: string
    path: string
    size: number
    uploadedAt: string
}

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
    documents?: Document[]
    createdAt: string
}

export default function CertificationRequestDetailPage({ params }: { params: { id: string } }) {
    const [request, setRequest] = useState<CertificationRequest | null>(null)
    const [loading, setLoading] = useState(true)
    const { toast } = useToast()

    useEffect(() => {
        fetchRequest()
    }, [])

    async function fetchRequest() {
        try {
            const response = await fetch(`/api/admin/certification-requests/${params.id}`)
            if (!response.ok) {
                throw new Error("Failed to fetch request")
            }
            const data = await response.json()
            setRequest(data.request)
        } catch (error) {
            console.error("Error:", error)
            toast({
                title: "Error",
                description: "Failed to load request details",
                variant: "destructive",
            })
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <PageLoader />
    if (!request) return <div>Request not found</div>

    const getDocLabel = (type: string) => {
        switch (type) {
            case 'scope': return 'Scope of Certification'
            case 'orgChart': return 'Organizational Chart'
            case 'policies': return 'Policies & Objectives'
            case 'riskRegister': return 'Risk Assessment Register'
            default: return type
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/admin/certification-requests">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <h1 className="text-3xl font-bold tracking-tight">Request Details</h1>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Company Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="text-sm font-medium text-gray-500">Company Name</div>
                            <div className="text-lg">{request.companyName}</div>
                        </div>
                        <div>
                            <div className="text-sm font-medium text-gray-500">Company Size</div>
                            <div>{request.companySize || "Not specified"}</div>
                        </div>
                        <div>
                            <div className="text-sm font-medium text-gray-500">Submitted On</div>
                            <div>{format(new Date(request.createdAt), "PPP p")}</div>
                        </div>
                        <div>
                            <div className="text-sm font-medium text-gray-500">Status</div>
                            <Badge className="mt-1">{request.status}</Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Contact Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="text-sm font-medium text-gray-500">Contact Name</div>
                            <div className="text-lg">{request.contactName}</div>
                        </div>
                        <div>
                            <div className="text-sm font-medium text-gray-500">Email</div>
                            <a href={`mailto:${request.contactEmail}`} className="text-blue-600 hover:underline">
                                {request.contactEmail}
                            </a>
                        </div>
                        <div>
                            <div className="text-sm font-medium text-gray-500">Phone</div>
                            <div>{request.contactPhone || "Not provided"}</div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Request Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="text-sm font-medium text-gray-500">Current Status</div>
                            <p className="mt-1 whitespace-pre-wrap text-gray-700">
                                {request.currentStatus || "No details provided."}
                            </p>
                        </div>
                        <div>
                            <div className="text-sm font-medium text-gray-500">Requirements</div>
                            <p className="mt-1 whitespace-pre-wrap text-gray-700">
                                {request.requirements || "No details provided."}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Uploaded Documents</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {request.documents && request.documents.length > 0 ? (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {request.documents.map((doc, idx) => (
                                    <div key={idx} className="flex items-start p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                                        <FileText className="h-8 w-8 text-blue-500 mr-3 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-sm truncate" title={doc.name}>
                                                {getDocLabel(doc.type)}
                                            </div>
                                            <div className="text-xs text-gray-500 truncate" title={doc.name}>
                                                {doc.name}
                                            </div>
                                            <div className="text-xs text-gray-400 mt-1">
                                                {(doc.size / 1024).toFixed(1)} KB
                                            </div>
                                        </div>
                                        <a href={doc.path} download target="_blank" rel="noopener noreferrer">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 ml-2">
                                                <Download className="h-4 w-4" />
                                            </Button>
                                        </a>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500 italic">
                                No documents uploaded with this request.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
