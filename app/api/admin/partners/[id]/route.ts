import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { query, queryOne } from '@/lib/db'
import fs from 'fs'
import path from 'path'
import { isValidImageFile, validateImageMagicBytes } from "@/lib/file-validation"

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        await requireRole("ADMIN")
        const id = params.id

        // Get current logo to delete file
        const partner = await queryOne('SELECT logo_url FROM partners WHERE id = $1', [id])
        if (!partner) return NextResponse.json({ error: "Partner not found" }, { status: 404 })

        // Delete file if it exists and is local
        if (partner.logo_url && partner.logo_url.startsWith('/uploads/')) {
            const filePath = path.join(process.cwd(), 'public', partner.logo_url)
            if (fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath)
                } catch (e) {
                    console.error("Failed to delete file:", e)
                }
            }
        }

        await query('DELETE FROM partners WHERE id = $1', [id])
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting partner:", error)
        return NextResponse.json({ error: "Failed to delete partner" }, { status: 500 })
    }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        await requireRole("ADMIN")
        const id = params.id
        const data = await req.formData()
        const name = data.get('name') as string
        const url = data.get('url') as string | null
        const file = data.get('logo') as File | null

        if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 })

        const current = await queryOne('SELECT logo_url FROM partners WHERE id = $1', [id])
        if (!current) return NextResponse.json({ error: "Partner not found" }, { status: 404 })

        let logoUrl = current.logo_url

        // Handle new logo upload
        if (file && file.size > 0) {
            const validation = isValidImageFile(file)
            if (!validation.valid) return NextResponse.json({ error: validation.error }, { status: 400 })

            const buffer = Buffer.from(await file.arrayBuffer())
            if (!validateImageMagicBytes(buffer)) return NextResponse.json({ error: "Invalid image content" }, { status: 400 })

            const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'partners')
            if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

            const ext = path.extname(file.name).toLowerCase() || ".png"
            const fileName = Date.now() + '-' + name.replace(/\s+/g, '_') + ext
            const filePath = path.join(uploadDir, fileName)

            fs.writeFileSync(filePath, buffer)

            logoUrl = `/uploads/partners/${fileName}`

            // Delete old logo
            if (current.logo_url && current.logo_url.startsWith('/uploads/') && current.logo_url !== logoUrl) {
                const oldPath = path.join(process.cwd(), 'public', current.logo_url)
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath)
            }
        }

        await query(
            'UPDATE partners SET name = $1, url = $2, logo_url = $3 WHERE id = $4',
            [name, url || null, logoUrl, id]
        )

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error("Error updating partner:", error)
        return NextResponse.json({ error: "Failed to update partner" }, { status: 500 })
    }
}
