import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const requests = await query(
            `SELECT * FROM certification_requests ORDER BY "createdAt" DESC`
        )

        return NextResponse.json({ requests })
    } catch (error) {
        console.error("Error fetching certification requests:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}
