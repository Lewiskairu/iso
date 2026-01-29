import { query, queryOne, queryAll } from "./db"
import { generateId } from "./db-helpers"

export interface Lead {
    id: string
    userId: string | null
    isoStandardId: string
    companyName: string
    companyLogo: string | null
    contactName: string
    contactEmail: string
    contactPhone: string | null
    companySize: string | null
    currentStatus: string | null
    requirements: string | null
    status: string
    assignedPartnerId: string | null
    notes: string | null
    createdAt: Date
    updatedAt: Date
    lastMessageAt: Date | null
    unreadMessagesCount: number
}

export interface CreateLeadData {
    userId?: string
    isoStandardId: string
    companyName: string
    companyLogo?: string | null
    contactName: string
    contactEmail: string
    contactPhone?: string | null
    companySize?: string | null
    requirements?: string | null
}

function rowToLead(row: any): Lead | null {
    if (!row) return null
    return {
        ...row,
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt),
        lastMessageAt: row.lastMessageAt ? new Date(row.lastMessageAt) : null,
    }
}

export async function createLead(data: CreateLeadData): Promise<Lead> {
    const id = generateId()
    const now = new Date()

    await query(
        `INSERT INTO leads (
      id, "userId", "isoStandardId", "companyName", "companyLogo", "contactName", "contactEmail",
      "contactPhone", "companySize", "requirements", status, "unreadMessagesCount",
      "createdAt", "updatedAt"
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'New', 0, $11, $12)`,
        [
            id,
            data.userId || null,
            data.isoStandardId,
            data.companyName,
            data.companyLogo || null,
            data.contactName,
            data.contactEmail,
            data.contactPhone || null,
            data.companySize || null,
            data.requirements || null,
            now,
            now,
        ]
    )

    const lead = await getLeadById(id)
    if (!lead) throw new Error("Failed to create lead")
    return lead
}

export async function getLeadById(id: string): Promise<Lead | null> {
    const row = await queryOne<any>(`SELECT * FROM leads WHERE id = $1`, [id])
    return rowToLead(row)
}

export async function getLeadByUserId(userId: string): Promise<Lead | null> {
    const row = await queryOne<any>(`SELECT * FROM leads WHERE "userId" = $1`, [userId])
    return rowToLead(row)
}

export async function updateLead(id: string, data: Partial<CreateLeadData>): Promise<void> {
    const updates: string[] = []
    const values: any[] = []
    let paramIndex = 1

    if (data.companyName !== undefined) {
        updates.push(`"companyName" = $${paramIndex++}`)
        values.push(data.companyName)
    }
    if (data.companyLogo !== undefined) {
        updates.push(`"companyLogo" = $${paramIndex++}`)
        values.push(data.companyLogo)
    }
    if (data.contactName !== undefined) {
        updates.push(`"contactName" = $${paramIndex++}`)
        values.push(data.contactName)
    }
    if (data.contactEmail !== undefined) {
        updates.push(`"contactEmail" = $${paramIndex++}`)
        values.push(data.contactEmail)
    }
    if (data.contactPhone !== undefined) {
        updates.push(`"contactPhone" = $${paramIndex++}`)
        values.push(data.contactPhone)
    }
    if (data.companySize !== undefined) {
        updates.push(`"companySize" = $${paramIndex++}`)
        values.push(data.companySize)
    }
    if (data.requirements !== undefined) {
        updates.push(`requirements = $${paramIndex++}`)
        values.push(data.requirements)
    }

    if (updates.length === 0) return

    updates.push(`"updatedAt" = $${paramIndex++}`)
    values.push(new Date())
    values.push(id)

    const whereParam = paramIndex
    await query(
        `UPDATE leads SET ${updates.join(", ")} WHERE id = $${whereParam}`,
        values
    )
}
