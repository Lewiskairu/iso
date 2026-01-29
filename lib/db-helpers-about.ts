import { queryOne, queryAll } from './db'

export async function getAboutUsContent() {
  const row = await queryOne('SELECT * FROM about_us ORDER BY updated_at DESC LIMIT 1')
  if (!row) return null
  return {
    tagline: row.tagline || '',
    vision: row.vision || '',
    mission: row.mission || '',
    services: row.services ? JSON.parse(row.services) : [],
  }
}

export async function getPartnerLogos() {
  const rows = await queryAll('SELECT logo_url, url, name FROM partners ORDER BY created_at DESC')
  return rows
}
