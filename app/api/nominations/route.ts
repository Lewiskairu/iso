import { NextResponse } from "next/server"
import { createNomination } from "@/lib/db-helpers-nominations"
import { z } from "zod"

const nominationSchema = z.object({
    nominatorName: z.string().min(2, "Name is required"),
    nominatorEmail: z.string().email("Invalid email address"),
    nomineeName: z.string().min(2, "Nominee name is required"),
    nomineeEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
    nominationType: z.enum(["ORGANIZATION", "LEADER", "OTHER"]),
    reason: z.string().min(10, "Please provide a detailed reason"),
})

export async function POST(request: Request) {
    try {
        const json = await request.json()
        const body = nominationSchema.parse(json)

        const nomination = await createNomination({
            nominatorName: body.nominatorName,
            nominatorEmail: body.nominatorEmail,
            nomineeName: body.nomineeName,
            nomineeEmail: body.nomineeEmail || undefined,
            nominationType: body.nominationType,
            reason: body.reason,
        })

        return NextResponse.json({ success: true, nomination }, { status: 201 })
    } catch (error: any) {
        console.error("Error submitting nomination:", error)

        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Validation failed", details: error.errors },
                { status: 400 }
            )
        }

        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}
