import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET() {
    try {
        const nominations = await query(`
      SELECT * FROM nominations 
      ORDER BY "createdAt" DESC
    `)

        return NextResponse.json({ nominations })
    } catch (error) {
        console.error("Error fetching nominations:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}
