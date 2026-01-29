import { NextRequest, NextResponse } from "next/server"
import { queryAll } from '@/lib/db'

export async function GET() {
  const partners = await queryAll('SELECT * FROM partners ORDER BY created_at DESC')
  return NextResponse.json(partners)
}
