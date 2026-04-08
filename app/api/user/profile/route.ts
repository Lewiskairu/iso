import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getUserById, updateUser } from "@/lib/db-helpers"
import { getLeadByUserId, updateLead } from "@/lib/db-helpers-leads"
import path from "path"
import { v4 as uuidv4 } from "uuid"
import { uploadFileToSupabase } from "@/lib/supabase-storage"
import { isValidImageFile, validateImageMagicBytes } from "@/lib/file-validation"

export async function GET(request: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const user = await getUserById(session.user.id)
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const lead = await getLeadByUserId(user.id)

        return NextResponse.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                image: user.image,
            },
            company: lead ? {
                id: lead.id,
                name: lead.companyName,
                details: lead.requirements,
                phone: lead.contactPhone,
                logo: lead.companyLogo
            } : null
        })
    } catch (error) {
        console.error("Error fetching profile:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const formData = await request.formData()
        const name = formData.get("name") as string
        const email = formData.get("email") as string
        const companyName = formData.get("companyName") as string
        const contactPhone = formData.get("contactPhone") as string
        const logoFile = formData.get("logo") as File | null

        let lead = await getLeadByUserId(session.user.id)

        // Handle File Upload
        let companyLogoUrl: string | undefined = undefined
        if (logoFile && logoFile.size > 0) {
            const validation = isValidImageFile(logoFile)
            if (!validation.valid) {
                return NextResponse.json({ error: validation.error }, { status: 400 })
            }

            try {
                const buffer = Buffer.from(await logoFile.arrayBuffer())
                if (!validateImageMagicBytes(buffer)) {
                    return NextResponse.json({ error: "Invalid image content" }, { status: 400 })
                }

                const ext = logoFile.name.split('.').pop()?.toLowerCase() || 'jpg'
                const filename = `${uuidv4()}-profile-logo.${ext}`

                companyLogoUrl = await uploadFileToSupabase(buffer, filename, 'uploads', logoFile.type)
            } catch (err) {
                console.error("Error uploading logo:", err)
            }
        }

        // Update User
        await updateUser(session.user.id, {
            name,
            email,
            image: companyLogoUrl
        })

        // Update or Create Lead
        if (lead) {
            await updateLead(lead.id, {
                companyName,
                contactPhone,
                companyLogo: companyLogoUrl,
                contactName: name,
                contactEmail: email
            })
        } else {
            // Create new lead if it doesn't exist
            const { createLead } = await import("@/lib/db-helpers-leads")
            const { queryAll } = await import("@/lib/db")

            // Get first available ISO standard as default
            const standards = await queryAll<{ id: string }>("SELECT id FROM iso_standards LIMIT 1")
            const defaultStandardId = standards[0]?.id || "1" // Fallback to "1" if no standards exist

            await createLead({
                userId: session.user.id,
                isoStandardId: defaultStandardId,
                companyName,
                contactName: name,
                contactEmail: email,
                contactPhone,
                companyLogo: companyLogoUrl || null,
                requirements: ""
            })
        }

        return NextResponse.json({
            message: "Profile updated successfully",
            companyLogo: companyLogoUrl
        })

    } catch (error) {
        console.error("Error updating profile:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
