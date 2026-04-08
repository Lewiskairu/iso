import { NextRequest, NextResponse } from "next/server"
import { createUser, getUserByEmail } from "@/lib/db-helpers"
import { createLead } from "@/lib/db-helpers-leads"
import { getAllIsoStandards } from "@/lib/db-helpers-assessments"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { writeFile } from "fs/promises"
import path from "path"
import { v4 as uuidv4 } from "uuid"
import { countAndCheckRateLimit } from "@/lib/rate-limit"
import { isValidImageFile, validateImageMagicBytes } from "@/lib/file-validation"

const signupSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  companyName: z.string().min(2, "Company Name is required"),
  companyDetails: z.string().optional(),
  contactPhone: z.string().optional(),
})

export async function POST(request: NextRequest) {
  // 1. Rate Limiting
  const ip = request.ip || request.headers.get("x-forwarded-for") || "unknown-ip"
  const rateLimitResult = countAndCheckRateLimit(`signup_${ip}`, 5, 2 * 60 * 1000) // 5 attempts per 2 mins

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": "120" } }
    )
  }

  try {
    const formData = await request.formData()

    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const name = formData.get("name") as string || undefined
    const companyName = formData.get("companyName") as string
    const companyDetails = formData.get("companyDetails") as string || undefined
    const contactPhone = formData.get("contactPhone") as string || undefined
    const logoFile = formData.get("logo") as File | null

    const rawData = {
      email,
      password,
      name,
      companyName,
      companyDetails,
      contactPhone
    }

    const validatedData = signupSchema.parse(rawData)

    // Check if user already exists
    const existingUser = await getUserByEmail(validatedData.email)

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      )
    }

    // Handle File Upload securely
    let companyLogoUrl: string | null = null
    if (logoFile && logoFile.size > 0) {
      const validation = isValidImageFile(logoFile)
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error || "Invalid file" }, { status: 400 })
      }

      try {
        const buffer = Buffer.from(await logoFile.arrayBuffer())

        // Final sanity check: magic bytes
        if (!validateImageMagicBytes(buffer)) {
          return NextResponse.json({ error: "File content does not match image extension" }, { status: 400 })
        }

        // Create unique filename - force extension to be safe
        const ext = logoFile.name.split('.').pop()?.toLowerCase() || 'jpg'
        const filename = `${uuidv4()}-${companyName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'logo'}.${ext}`
        const uploadDir = path.join(process.cwd(), "public/uploads")

        // Ensure directory exists (optional, usually exists)
        // await mkdir(uploadDir, { recursive: true }) 

        await writeFile(path.join(uploadDir, filename), buffer)
        companyLogoUrl = `/uploads/${filename}`
      } catch (err) {
        console.error("Error uploading logo:", err)
        // Continue without logo if upload fails
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12)

    // Create user
    const user = await createUser({
      email: validatedData.email,
      password: hashedPassword,
      name: validatedData.name,
      role: "USER",
    })

    // Get a default ISO standard for the lead (required field)
    const standards = await getAllIsoStandards()
    const defaultStandard = standards.find(s => s.code === 'KW-ISO-COMBINED') || standards[0]

    // Create Lead for company details
    if (user && user.id) {
      await createLead({
        userId: user.id,
        isoStandardId: defaultStandard ? defaultStandard.id : 'default-id',
        companyName: validatedData.companyName,
        companyLogo: companyLogoUrl,
        contactName: validatedData.name || 'Admin',
        contactEmail: validatedData.email,
        contactPhone: validatedData.contactPhone,
        requirements: validatedData.companyDetails,
      }).catch(err => {
        console.error("Failed to create lead for new user:", err)
      })
    }

    return NextResponse.json(
      {
        message: "User created successfully",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          createdAt: user.createdAt,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Signup error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
