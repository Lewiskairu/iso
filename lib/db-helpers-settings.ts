/**
 * Database Helper Functions for Site Settings
 */

import { query, queryOne, queryAll } from "./db"
import { generateId } from "./db-helpers"

export interface SiteSetting {
  id: string
  key: string
  value: string | null
  category: string | null
  type: string | null
  label: string | null
  description: string | null
  isPublic: boolean
  requiresRestart: boolean
  createdAt: Date
  updatedAt: Date
}

export interface SettingsByCategory {
  [category: string]: SiteSetting[]
}

function rowToSiteSetting(row: any): SiteSetting {
  // Handle backward compatibility - columns may not exist yet
  return {
    id: row.id,
    key: row.key,
    value: row.value,
    category: row.category || null,
    type: row.type || 'string',
    label: row.label || null,
    description: row.description || null,
    isPublic: row.isPublic === true || false,
    requiresRestart: row.requiresRestart === true || false,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  } as SiteSetting
}

export async function getSiteSetting(key: string): Promise<string | null> {
  const row = await queryOne<any>(`SELECT * FROM site_settings WHERE "key" = $1`, [key])
  if (!row) return null
  return row.value
}

export async function getAllSiteSettings(): Promise<Record<string, string | null>> {
  const rows = await queryAll<any>(`SELECT * FROM site_settings`)
  const settings: Record<string, string | null> = {}
  rows.forEach((row) => {
    settings[row.key] = row.value
  })
  return settings
}

export async function getSiteSettingsByCategory(): Promise<SettingsByCategory> {
  // Try to get settings, handling case where category column doesn't exist
  let rows: any[]
  try {
    // First try with category ordering (new structure)
    rows = await queryAll<any>(`SELECT * FROM site_settings ORDER BY "category", "key"`)
  } catch (error: any) {
    // If category column doesn't exist, fall back to simple ordering
    if (error.message?.includes('column') && error.message?.includes('category')) {
      rows = await queryAll<any>(`SELECT * FROM site_settings ORDER BY "key"`)
    } else {
      throw error
    }
  }

  const settingsByCategory: SettingsByCategory = {}
  rows.forEach((row) => {
    // Use category if it exists, otherwise default to 'general'
    const category = row.category || 'general'
    if (!settingsByCategory[category]) {
      settingsByCategory[category] = []
    }
    settingsByCategory[category].push(rowToSiteSetting(row))
  })
  return settingsByCategory
}

export async function getSiteSettingDetail(key: string): Promise<SiteSetting | null> {
  const row = await queryOne<any>(`SELECT * FROM site_settings WHERE "key" = $1`, [key])
  if (!row) return null
  return rowToSiteSetting(row)
}

export async function setSiteSetting(key: string, value: string | null): Promise<void> {
  // Check if setting exists
  const existing = await queryOne<any>(`SELECT id FROM site_settings WHERE "key" = $1`, [key])

  if (existing) {
    // Update existing
    await query(`UPDATE site_settings SET value = $1, "updatedAt" = NOW() WHERE "key" = $2`, [value, key])
  } else {
    // Insert new
    const id = generateId()
    await query(
      `INSERT INTO site_settings (id, "key", value, "createdAt", "updatedAt") VALUES ($1, $2, $3, NOW(), NOW())`,
      [id, key, value]
    )
  }
}

export async function setMultipleSiteSettings(updates: { key: string; value: string | null }[]): Promise<void> {
  // Update multiple settings in a transaction
  for (const update of updates) {
    await setSiteSetting(update.key, update.value)
  }
}

export async function getSiteSettingsForDisplay(): Promise<{
  companyName: string
  companyLogo: string
  footerText: string
  contactEmail: string
  contactPhone: string
  contactAddress: string
  socialFacebook: string
  socialTwitter: string
  socialLinkedin: string
  socialInstagram: string
  socialYoutube: string
  heroTitle: string
  heroSubtitle: string
  heroImage: string
  heroCtaPrimaryText: string
  heroCtaPrimaryLink: string
  heroCtaSecondaryText: string
  heroCtaSecondaryLink: string
  heroStats: Array<{ label: string; value: string }>
}> {
  const settings = await getAllSiteSettings()

  // Parse hero stats JSON
  let heroStats = []
  try {
    heroStats = settings.hero_stats ? JSON.parse(settings.hero_stats) : []
  } catch (e) {
    heroStats = []
  }

  return {
    companyName: settings.company_name || settings.companyName || "ISO Compliance Hub",
    companyLogo: settings.company_logo || settings.companyLogo || "/logo.png",
    footerText: settings.footer_text || settings.footerText || "© 2024 ISO Compliance Hub. All rights reserved.",
    contactEmail: settings.contact_email || settings.contactEmail || "",
    contactPhone: settings.contact_phone || settings.contactPhone || "",
    contactAddress: settings.contact_address || settings.contactAddress || "",
    socialFacebook: settings.social_facebook || settings.socialFacebook || "",
    socialTwitter: settings.social_twitter || settings.socialTwitter || "",
    socialLinkedin: settings.social_linkedin || settings.socialLinkedin || "",
    socialInstagram: settings.social_instagram || settings.socialInstagram || "",
    socialYoutube: settings.social_youtube || settings.socialYoutube || "",
    heroTitle: settings.hero_title || settings.heroTitle || "Welcome to " + (settings.company_name || "ISO Compliance Hub"),
    heroSubtitle: settings.hero_subtitle || settings.heroSubtitle || "Empowering businesses through excellence",
    heroImage: settings.hero_image || settings.heroImage || "/images/team-celebration.jpg",
    heroCtaPrimaryText: settings.hero_cta_primary_text || settings.heroCtaPrimaryText || "Get Started",
    heroCtaPrimaryLink: settings.hero_cta_primary_link || settings.heroCtaPrimaryLink || "/certification/request",
    heroCtaSecondaryText: settings.hero_cta_secondary_text || settings.heroCtaSecondaryText || "Learn More",
    heroCtaSecondaryLink: settings.hero_cta_secondary_link || settings.heroCtaSecondaryLink || "/about",
    heroStats,
  }
}

