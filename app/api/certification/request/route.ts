import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query } from "@/lib/db"
import { generateId } from "@/lib/db-helpers"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import { z } from "zod"

const requestSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  contactName: z.string().min(2, "Contact name is required"),
  contactEmail: z.string().email("Valid email is required"),
  contactPhone: z.string().optional(),
  companySize: z.string().optional(),
  currentStatus: z.string().optional(),
  requirements: z.string().optional(),
  isoStandardId: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    const formData = await request.formData()

    // Extract text fields
    const rawData: any = {}
    formData.forEach((value, key) => {
      if (typeof value === 'string') {
        rawData[key] = value
      }
    })

    const validatedData = requestSchema.parse(rawData)

    // Handle file uploads
    const documents: any[] = []
    const files = Array.from(formData.entries()).filter(([_, value]) => value instanceof File) as [string, File][]

    if (files.length > 0) {
      const uploadDir = path.join(process.cwd(), "public/uploads/certification")
      await mkdir(uploadDir, { recursive: true })

      for (const [key, file] of files) {
        if (file.size > 0) {
          const buffer = Buffer.from(await file.arrayBuffer())
          const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "")}`
          const filePath = path.join(uploadDir, fileName)

          await writeFile(filePath, buffer)

          documents.push({
            type: key, // e.g. "scope", "orgChart"
            name: file.name,
            path: `/uploads/certification/${fileName}`,
            size: file.size,
            uploadedAt: new Date().toISOString()
          })
        }
      }
    }

    const requestId = generateId()
    const now = new Date()

    await query(
      `INSERT INTO certification_requests ("id", "userId", "companyName", "contactName", "contactEmail", "contactPhone", "companySize", "currentStatus", "requirements", "status", "documents", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'NEW', $10, $11, $12)`,
      [
        requestId,
        session?.user?.id || null,
        validatedData.companyName,
        validatedData.contactName,
        validatedData.contactEmail,
        validatedData.contactPhone || null,
        validatedData.companySize || null,
        validatedData.currentStatus || null,
        validatedData.requirements || null,
        JSON.stringify(documents),
        now,
        now,
      ]
    )

    return NextResponse.json(
      { message: "Certification request submitted successfully", requestId },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Certification request error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
