import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { createMessage, getMessagesByLeadId } from "@/lib/db-helpers-messages"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const leadId = searchParams.get("leadId")

    if (!leadId) {
      return NextResponse.json({ error: "leadId is required" }, { status: 400 })
    }

    // Check if user has access to this lead (admin or assigned partner)
    const messages = await getMessagesByLeadId(leadId)
    return NextResponse.json(messages)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()
    const { leadId, message, isInternal } = data

    if (!leadId || !message) {
      return NextResponse.json({ error: "leadId and message are required" }, { status: 400 })
    }

    const newMessage = await createMessage({
      leadId,
      senderId: session.user.id,
      senderRole: session.user.role || "USER",
      message,
      isInternal: isInternal || false,
    })

    return NextResponse.json(newMessage, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}








