"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { useToast } from "@/components/ui/use-toast"
import { PageLoader } from "@/components/ui/loader"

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
}

export default function NominationsPage() {
    const [nominations, setNominations] = useState<Nomination[]>([])
    const [loading, setLoading] = useState(true)
    const { toast } = useToast()

    useEffect(() => {
        fetchNominations()
    }, [])

    async function fetchNominations() {
        try {
            const response = await fetch("/api/admin/nominations")
            if (!response.ok) throw new Error("Failed to fetch nominations")
            const data = await response.json()
            setNominations(data.nominations)
        } catch (error) {
            console.error("Error loading nominations:", error)
            toast({
                title: "Error",
                description: "Failed to load nominations",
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
                <h1 className="text-3xl font-bold tracking-tight">Nominations</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Nominations</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Nominator</TableHead>
                                <TableHead>Nominee</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="w-[300px]">Reason</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {nominations.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8">
                                        No nominations found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                nominations.map((nomination) => (
                                    <TableRow key={nomination.id}>
                                        <TableCell>
                                            {format(new Date(nomination.createdAt), "MMM d, yyyy")}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{nomination.nominatorName}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {nomination.nominatorEmail}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{nomination.nomineeName}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {nomination.nomineeEmail || "No email"}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{nomination.nominationType}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    nomination.status === "NEW" ? "default" : "secondary"
                                                }
                                            >
                                                {nomination.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="max-w-md truncate" title={nomination.reason}>
                                            {nomination.reason}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" asChild>
                                                <a href={`/admin/nominations/${nomination.id}`}>View</a>
                                            </Button>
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
