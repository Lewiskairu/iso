/**
 * Database Helper Functions
 * Type-safe helpers for common database operations
 */

import { query, queryOne, queryAll } from "./db"
import { randomBytes } from "crypto"

// Generate a unique ID (similar to cuid but simpler)
export function generateId(): string {
  return randomBytes(16).toString("hex")
}

// User types
export type UserRole = "USER" | "ADMIN" | "PARTNER"

export interface User {
  id: string
  email: string
  emailVerified: Date | null
  password: string | null
  name: string | null
  image: string | null
  role: UserRole
  createdAt: Date
  updatedAt: Date
}

export interface CreateUserData {
  email: string
  password?: string
  name?: string
  role?: UserRole
  image?: string | null
}

// Helper to convert database row to User (handles date strings from PostgreSQL)
function rowToUser(row: any): User | null {
  if (!row) return null
  return {
    ...row,
    emailVerified: row.emailVerified ? new Date(row.emailVerified) : null,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  } as User
}

// User helper functions
export async function createUser(data: CreateUserData): Promise<User> {
  const id = generateId()
  const now = new Date()

  await query(
    `INSERT INTO users (id, email, password, name, role, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      data.email,
      data.password || null,
      data.name || null,
      data.role || "USER",
      now,
      now,
    ]
  )

  const user = await getUserById(id)
  if (!user) throw new Error("Failed to create user")
  return user
}

export async function getUserById(id: string): Promise<User | null> {
  const row = await queryOne<any>(`SELECT * FROM users WHERE id = $1`, [id])
  return rowToUser(row)
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const row = await queryOne<any>(`SELECT * FROM users WHERE email = $1`, [email])
  return rowToUser(row)
}

export async function updateUser(id: string, data: Partial<CreateUserData>): Promise<void> {
  const updates: string[] = []
  const values: any[] = []
  let paramIndex = 1

  if (data.email !== undefined) {
    updates.push(`email = $${paramIndex++}`)
    values.push(data.email)
  }
  if (data.password !== undefined) {
    updates.push(`password = $${paramIndex++}`)
    values.push(data.password)
  }
  if (data.name !== undefined) {
    updates.push(`name = $${paramIndex++}`)
    values.push(data.name)
  }
  if (data.role !== undefined) {
    updates.push(`role = $${paramIndex++}`)
    values.push(data.role)
  }
  if (data.image !== undefined) {
    updates.push(`image = $${paramIndex++}`)
    values.push(data.image)
  }

  if (updates.length === 0) return

  updates.push(`"updatedAt" = $${paramIndex++}`)
  values.push(new Date())
  values.push(id)

  const whereParam = paramIndex
  await query(
    `UPDATE users SET ${updates.join(", ")} WHERE id = $${whereParam}`,
    values
  )
}

// NextAuth Account helpers
export interface Account {
  id: string
  userId: string
  type: string
  provider: string
  providerAccountId: string
  refresh_token: string | null
  access_token: string | null
  expires_at: number | null
  token_type: string | null
  scope: string | null
  id_token: string | null
  session_state: string | null
}

export async function createAccount(data: Omit<Account, "id">): Promise<Account> {
  const id = generateId()
  await query(
    `INSERT INTO accounts (id, "userId", type, provider, "providerAccountId", refresh_token, access_token, expires_at, token_type, scope, id_token, session_state)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [
      id,
      data.userId,
      data.type,
      data.provider,
      data.providerAccountId,
      data.refresh_token || null,
      data.access_token || null,
      data.expires_at || null,
      data.token_type || null,
      data.scope || null,
      data.id_token || null,
      data.session_state || null,
    ]
  )
  return getAccountById(id) as Promise<Account>
}

function rowToAccount(row: any): Account | null {
  if (!row) return null
  return row as Account
}

export async function getAccountById(id: string): Promise<Account | null> {
  const row = await queryOne<any>(`SELECT * FROM accounts WHERE id = $1`, [id])
  return rowToAccount(row)
}

export async function getAccountByProvider(
  provider: string,
  providerAccountId: string
): Promise<Account | null> {
  const row = await queryOne<any>(
    `SELECT * FROM accounts WHERE provider = $1 AND "providerAccountId" = $2`,
    [provider, providerAccountId]
  )
  return rowToAccount(row)
}

export async function deleteAccount(id: string): Promise<void> {
  await query(`DELETE FROM accounts WHERE id = $1`, [id])
}

// Session helpers
export interface Session {
  id: string
  sessionToken: string
  userId: string
  expires: Date
}

function rowToSession(row: any): Session | null {
  if (!row) return null
  return {
    ...row,
    expires: new Date(row.expires),
  } as Session
}

export async function createSession(data: Omit<Session, "id">): Promise<Session> {
  const id = generateId()
  await query(
    `INSERT INTO sessions (id, "sessionToken", "userId", expires) VALUES ($1, $2, $3, $4)`,
    [id, data.sessionToken, data.userId, data.expires]
  )
  const session = await getSessionById(id)
  if (!session) throw new Error("Failed to create session")
  return session
}

export async function getSessionByToken(sessionToken: string): Promise<Session | null> {
  const row = await queryOne<any>(
    `SELECT * FROM sessions WHERE "sessionToken" = $1`,
    [sessionToken]
  )
  return rowToSession(row)
}

export async function getSessionById(id: string): Promise<Session | null> {
  const row = await queryOne<any>(`SELECT * FROM sessions WHERE id = $1`, [id])
  return rowToSession(row)
}

export async function deleteSession(id: string): Promise<void> {
  await query(`DELETE FROM sessions WHERE id = $1`, [id])
}

export async function deleteSessionByToken(sessionToken: string): Promise<void> {
  await query(`DELETE FROM sessions WHERE "sessionToken" = $1`, [sessionToken])
}

// Verification token helpers
export interface VerificationToken {
  identifier: string
  token: string
  expires: Date
}

export async function createVerificationToken(
  data: VerificationToken
): Promise<VerificationToken> {
  await query(
    `INSERT INTO verification_tokens (identifier, token, expires) VALUES ($1, $2, $3)
     ON CONFLICT (identifier, token) DO UPDATE SET token = EXCLUDED.token, expires = EXCLUDED.expires`,
    [data.identifier, data.token, data.expires]
  )
  return data
}

function rowToVerificationToken(row: any): VerificationToken | null {
  if (!row) return null
  return {
    ...row,
    expires: new Date(row.expires),
  } as VerificationToken
}

export async function getVerificationToken(
  identifier: string,
  token: string
): Promise<VerificationToken | null> {
  const row = await queryOne<any>(
    `SELECT * FROM verification_tokens WHERE identifier = $1 AND token = $2`,
    [identifier, token]
  )
  return rowToVerificationToken(row)
}

export async function deleteVerificationToken(identifier: string, token: string): Promise<void> {
  await query(
    `DELETE FROM verification_tokens WHERE identifier = $1 AND token = $2`,
    [identifier, token]
  )
}
