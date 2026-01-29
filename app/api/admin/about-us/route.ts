import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth-helpers"
import { query, queryOne } from '@/lib/db'

export async function GET() {
  const row = await queryOne('SELECT * FROM about_us ORDER BY updated_at DESC LIMIT 1')
  return NextResponse.json(row)
}

export async function POST(req: NextRequest) {
  await requireRole("ADMIN")
  const { tagline, vision, mission, services } = await req.json()
  await query(
    'INSERT INTO about_us (tagline, vision, mission, services, updated_at) VALUES ($1, $2, $3, $4, NOW())',
    [tagline, vision, mission, JSON.stringify(services)]
  )
  return NextResponse.json({ success: true })
}

export async function PUT(req: NextRequest) {
  await requireRole("ADMIN")
  const { tagline, vision, mission, services } = await req.json()
  await query(
    'UPDATE about_us SET tagline=$1, vision=$2, mission=$3, services=$4, updated_at=NOW() WHERE id=(SELECT id FROM about_us ORDER BY updated_at DESC LIMIT 1)',
    [tagline, vision, mission, JSON.stringify(services)]
  )
  return NextResponse.json({ success: true })
}
