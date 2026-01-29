import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const nominationId = params.id
        const nominations = await query(
            `SELECT * FROM nominations WHERE id = $1`,
            [nominationId]
        )

        if (nominations.length === 0) {
            return NextResponse.json(
                { error: "Nomination not found" },
                { status: 404 }
            )
        }

        return NextResponse.json({ nomination: nominations[0] })
    } catch (error) {
        console.error("Error fetching nomination:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}
