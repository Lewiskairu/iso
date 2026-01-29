import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { query, queryAll } from '@/lib/db'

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
  // Save file to public/uploads/partners
  const fs = require('fs')
  const path = require('path')
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'partners')
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })
  const fileName = Date.now() + '-' + file.name.replace(/\s+/g, '_')
  const filePath = path.join(uploadDir, fileName)
  const buffer = Buffer.from(await file.arrayBuffer())
  fs.writeFileSync(filePath, buffer)
  const logoUrl = `/uploads/partners/${fileName}`
  await query('INSERT INTO partners (name, url, logo_url, created_at) VALUES ($1, $2, $3, NOW())', [name, url || null, logoUrl])
  return NextResponse.json({ success: true })
}
