import { query, queryOne } from "./db"
import { generateId } from "./db-helpers"

export interface Nomination {
    id: string
    nominatorName: string
    nominatorEmail: string
    nomineeName: string
    nomineeEmail: string | null
    nominationType: "ORGANIZATION" | "LEADER" | "OTHER"
    reason: string
    status: "NEW" | "REVIEWED"
    createdAt: Date
    updatedAt: Date
}

export interface CreateNominationData {
    nominatorName: string
    nominatorEmail: string
    nomineeName: string
    nomineeEmail?: string
    nominationType: "ORGANIZATION" | "LEADER" | "OTHER"
    reason: string
}

function rowToNomination(row: any): Nomination | null {
    if (!row) return null
    return {
        ...row,
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt),
    }
}

export async function createNomination(data: CreateNominationData): Promise<Nomination> {
    const id = generateId()
    const now = new Date()

    await query(
        `INSERT INTO nominations (
      id, "nominatorName", "nominatorEmail", "nomineeName", "nomineeEmail",
      "nominationType", reason, status, "createdAt", "updatedAt"
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
            id,
            data.nominatorName,
            data.nominatorEmail,
            data.nomineeName,
            data.nomineeEmail || null,
            data.nominationType,
            data.reason,
            "NEW",
            now,
            now,
        ]
    )

    const nomination = await getNominationById(id)
    if (!nomination) throw new Error("Failed to create nomination")
    return nomination
}

export async function getNominationById(id: string): Promise<Nomination | null> {
    const row = await queryOne<any>(`SELECT * FROM nominations WHERE id = $1`, [id])
    return rowToNomination(row)
}
