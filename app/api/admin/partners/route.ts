import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { query, queryAll } from '@/lib/db'
import { isValidImageFile, validateImageMagicBytes } from "@/lib/file-validation"
import { uploadFileToSupabase } from "@/lib/supabase-storage"
import path from "path"

export async function GET() {
  await requireRole("ADMIN")
  const partners = await queryAll('SELECT * FROM partners ORDER BY created_at DESC')
  return NextResponse.json(partners)
}

export async function POST(req: NextRequest) {
  await requireRole("ADMIN")
  const data = await req.formData()
  const name = data.get('name') as string
  const url = data.get('url') as string | null
  const file = data.get('logo') as File | null
  if (!name || !file) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  const validation = isValidImageFile(file)
  if (!validation.valid) return NextResponse.json({ error: validation.error }, { status: 400 })

  const buffer = Buffer.from(await file.arrayBuffer())
  if (!validateImageMagicBytes(buffer)) return NextResponse.json({ error: "Invalid image content" }, { status: 400 })

  // Upload file securely to Supabase Storage (bucket: partners)
  const ext = path.extname(file.name).toLowerCase() || ".png"
  const fileName = Date.now() + '-' + name.replace(/\s+/g, '_') + ext

  const logoUrl = await uploadFileToSupabase(buffer, fileName, 'partners', file.type)

  await query('INSERT INTO partners (name, url, logo_url, created_at) VALUES ($1, $2, $3, NOW())', [name, url || null, logoUrl])
  return NextResponse.json({ success: true })
}
