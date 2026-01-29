"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const nominationSchema = z.object({
    nominatorName: z.string().min(2, "Name is required"),
    nominatorEmail: z.string().email("Invalid email address"),
    nomineeName: z.string().min(2, "Nominee name is required"),
    nomineeEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
    nominationType: z.enum(["ORGANIZATION", "LEADER", "OTHER"]),
    reason: z.string().min(10, "Please provide a detailed reason (at least 10 characters)"),
})

type NominationFormValues = z.infer<typeof nominationSchema>

export function NominationForm() {
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)

    const form = useForm<NominationFormValues>({
        resolver: zodResolver(nominationSchema),
        defaultValues: {
            nominatorName: "",
            nominatorEmail: "",
            nomineeName: "",
            nomineeEmail: "",
            nominationType: "ORGANIZATION",
            reason: "",
        },
    })

    async function onSubmit(values: NominationFormValues) {
        setLoading(true)
        try {
            const response = await fetch("/api/nominations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values),
            })

            if (!response.ok) {
                throw new Error("Failed to submit nomination")
            }

            toast({
                title: "Nomination Submitted",
                description: "Thank you for your nomination! Our team will review it shortly.",
            })
            form.reset()
        } catch (error) {
            console.error("Nomination error:", error)
            toast({
                variant: "destructive",
                title: "Error",
                description: "Something went wrong. Please try again later.",
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Submit a Nomination</CardTitle>
                <CardDescription>
                    Recognize an organization or a leader for their commitment to excellence and ISO standards.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="nominatorName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Your Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="John Doe" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="nominatorEmail"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Your Email</FormLabel>
                                        <FormControl>
                                            <Input placeholder="john@example.com" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="nomineeName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nominee Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Organization or Individual Name" {...field} />
                                        </FormControl>
                                        <FormDescription>Who are you nominating?</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="nomineeEmail"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nominee Email (Optional)</FormLabel>
                                        <FormControl>
                                            <Input placeholder="nominee@example.com" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="nominationType"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nomination Type</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a type" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="ORGANIZATION">Organization</SelectItem>
                                            <SelectItem value="LEADER">Individual Leader</SelectItem>
                                            <SelectItem value="OTHER">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="reason"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Reason for Nomination</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Tell us why this nominee deserves recognition..."
                                            className="min-h-[120px]"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Submitting..." : "Submit Nomination"}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
