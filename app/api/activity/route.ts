import { NextRequest, NextResponse } from "next/server"
import { getCompletedAssessmentsWithUsers } from "@/lib/db-helpers-assessments"

export async function GET(request: NextRequest) {
    try {
        const businesses = await getCompletedAssessmentsWithUsers(10)
        return NextResponse.json({ businesses })
    } catch (error) {
        console.error("Error fetching activity:", error)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        )
    }
}
