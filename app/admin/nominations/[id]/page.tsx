"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { format } from "date-fns"
import { ArrowLeft, Mail, User, Building2, Calendar } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { PageLoader } from "@/components/ui/loader"
import { useToast } from "@/components/ui/use-toast"

interface Nomination {
    id: string
    nominatorName: string
    nominatorEmail: string
    nomineeName: string
    nomineeEmail: string | null
    nominationType: string
    reason: string
    status: string
    createdAt: string
    updatedAt: string
}

export default function NominationDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const id = params.id as string
    const { toast } = useToast()

    const [nomination, setNomination] = useState<Nomination | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchNomination()
    }, [id])

    async function fetchNomination() {
        try {
            const response = await fetch(`/api/admin/nominations/${id}`)
            if (!response.ok) {
                throw new Error("Failed to fetch nomination details")
            }
            const data = await response.json()
            setNomination(data.nomination)
        } catch (error) {
            console.error("Error:", error)
            toast({
                title: "Error",
                description: "Failed to load nomination details",
                variant: "destructive",
            })
            router.push("/admin/nominations")
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <PageLoader />
    if (!nomination) return null

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <h1 className="text-2xl font-bold tracking-tight">Nomination Details</h1>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Nominator Details */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5 text-blue-500" />
                            Nominator Information
                        </CardTitle>
                        <CardDescription>Who submitted this nomination</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Name</label>
                            <div className="font-medium text-lg">{nomination.nominatorName}</div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Email</label>
                            <div className="flex items-center gap-2 mt-1">
                                <Mail className="h-4 w-4 text-gray-400" />
                                <a href={`mailto:${nomination.nominatorEmail}`} className="text-blue-600 hover:underline">
                                    {nomination.nominatorEmail}
                                </a>
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Submitted On</label>
                            <div className="flex items-center gap-2 mt-1">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span>{format(new Date(nomination.createdAt), "PPP p")}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Nominee Details */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Building2 className="h-5 w-5 text-purple-500" />
                            Nominee Information
                        </CardTitle>
                        <CardDescription>Who is being nominated</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Name</label>
                            <div className="font-medium text-lg">{nomination.nomineeName}</div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Type</label>
                            <div className="mt-1">
                                <Badge variant="outline" className="text-sm">
                                    {nomination.nominationType}
                                </Badge>
                            </div>
                        </div>
                        {nomination.nomineeEmail && (
                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Email</label>
                                <div className="flex items-center gap-2 mt-1">
                                    <Mail className="h-4 w-4 text-gray-400" />
                                    <a href={`mailto:${nomination.nomineeEmail}`} className="text-blue-600 hover:underline">
                                        {nomination.nomineeEmail}
                                    </a>
                                </div>
                            </div>
                        )}
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Status</label>
                            <div className="mt-1">
                                <Badge variant={nomination.status === 'NEW' ? 'default' : 'secondary'}>
                                    {nomination.status}
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Reason */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Reason for Nomination</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="prose max-w-none text-gray-700 dark:text-gray-300">
                            <p className="whitespace-pre-wrap leading-relaxed">{nomination.reason}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
