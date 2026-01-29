import { NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export const dynamic = 'force-dynamic'

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const id = params.id
        const requests = await query(
            `SELECT * FROM certification_requests WHERE id = $1`,
            [id]
        ) as any[]

        if (!requests || requests.length === 0) {
            return NextResponse.json(
                { error: "Request not found" },
                { status: 404 }
            )
        }

        return NextResponse.json({ request: requests[0] })
    } catch (error) {
        console.error("Error fetching certification request:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}
