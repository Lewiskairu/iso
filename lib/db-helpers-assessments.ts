/**
 * Database Helper Functions for ISO Standards, Assessments, Clauses, Questions, and Answers
 */

import { query, queryOne, queryAll } from "./db"
import { generateId } from "./db-helpers"

// Types
export type QuestionType = "YES_NO" | "SCALE" | "MULTIPLE_CHOICE" | "TEXT"

export interface IsoStandard {
  id: string
  code: string
  name: string
  description: string | null
  year: number | null
  active: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Clause {
  id: string
  isoStandardId: string
  number: string
  title: string
  description: string | null
  weight: number
  order: number
  createdAt: Date
  updatedAt: Date
}

export interface Question {
  id: string
  clauseId: string
  text: string
  description: string | null
  type: QuestionType
  options: any | null
  weight: number
  order: number
  required: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Assessment {
  id: string
  userId: string
  isoStandardId: string
  title: string | null
  status: string
  complianceScore: number | null
  maturityLevel: string | null
  completedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface Answer {
  id: string
  assessmentId: string
  questionId: string
  value: string
  textValue: string | null
  score: number | null
  createdAt: Date
  updatedAt: Date
}

// Helper functions to convert database rows to types
function rowToIsoStandard(row: any): IsoStandard {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    year: row.year ? parseInt(row.year) : null,
    active: row.active !== false,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }
}

function rowToClause(row: any): Clause {
  return {
    id: row.id,
    isoStandardId: row.isoStandardId,
    number: row.number,
    title: row.title,
    description: row.description,
    weight: parseFloat(row.weight || 1.0),
    order: row.order || 0,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }
}

function rowToQuestion(row: any): Question {
  return {
    id: row.id,
    clauseId: row.clauseId,
    text: row.text,
    description: row.description,
    type: row.type,
    options: row.options,
    weight: parseFloat(row.weight || 1.0),
    order: row.order || 0,
    required: row.required !== false,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }
}

function rowToAssessment(row: any): Assessment {
  return {
    id: row.id,
    userId: row.userId,
    isoStandardId: row.isoStandardId,
    title: row.title,
    status: row.status || "IN_PROGRESS",
    complianceScore: row.complianceScore ? parseFloat(row.complianceScore) : null,
    maturityLevel: row.maturityLevel,
    completedAt: row.completedAt ? new Date(row.completedAt) : null,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }
}

function rowToAnswer(row: any): Answer {
  return {
    id: row.id,
    assessmentId: row.assessmentId,
    questionId: row.questionId,
    value: row.value,
    textValue: row.textValue,
    score: row.score ? parseFloat(row.score) : null,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }
}

// ISO Standards functions
export async function getAllIsoStandards(includeInactive = false): Promise<IsoStandard[]> {
  const sql = includeInactive
    ? `SELECT * FROM iso_standards ORDER BY code ASC`
    : `SELECT * FROM iso_standards WHERE active = TRUE ORDER BY code ASC`
  const rows = await queryAll<any>(sql)
  return rows.map(rowToIsoStandard)
}

export async function getIsoStandardById(id: string): Promise<IsoStandard | null> {
  const row = await queryOne<any>(`SELECT * FROM iso_standards WHERE id = $1`, [id])
  return row ? rowToIsoStandard(row) : null
}

// Clauses functions
export async function getClausesByIsoStandard(isoStandardId: string): Promise<Clause[]> {
  const rows = await queryAll<any>(
    `SELECT * FROM clauses WHERE "isoStandardId" = $1 ORDER BY "order" ASC, number ASC`,
    [isoStandardId]
  )
  return rows.map(rowToClause)
}

export async function getClauseById(id: string): Promise<Clause | null> {
  const row = await queryOne<any>(`SELECT * FROM clauses WHERE id = $1`, [id])
  return row ? rowToClause(row) : null
}

// Questions functions
export async function getQuestionsByClause(clauseId: string): Promise<Question[]> {
  const rows = await queryAll<any>(
    `SELECT * FROM questions WHERE "clauseId" = $1 ORDER BY "order" ASC`,
    [clauseId]
  )
  return rows.map(rowToQuestion)
}

// Assessments functions
export async function getAssessmentsByUser(userId: string): Promise<Assessment[]> {
  const rows = await queryAll<any>(
    `SELECT * FROM assessments WHERE "userId" = $1 ORDER BY "createdAt" DESC`,
    [userId]
  )
  return rows.map(rowToAssessment)
}

export async function getAssessmentById(id: string): Promise<Assessment | null> {
  const row = await queryOne<any>(`SELECT * FROM assessments WHERE id = $1`, [id])
  return row ? rowToAssessment(row) : null
}

export interface CreateAssessmentData {
  userId: string
  isoStandardId: string
  title?: string | null
}

export async function createAssessment(data: CreateAssessmentData): Promise<Assessment> {
  const id = generateId()
  const now = new Date()

  await query(
    `INSERT INTO assessments (id, "userId", "isoStandardId", title, status, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, 'IN_PROGRESS', $5, $6)`,
    [id, data.userId, data.isoStandardId, data.title || null, now, now]
  )

  const assessment = await getAssessmentById(id)
  if (!assessment) throw new Error("Failed to create assessment")
  return assessment
}

export async function updateAssessment(
  id: string,
  data: Partial<{
    title: string | null
    status: string
    complianceScore: number | null
    maturityLevel: string | null
    completedAt: Date | null
  }>
): Promise<void> {
  const updates: string[] = []
  const params: any[] = []
  let paramIndex = 1

  if (data.title !== undefined) {
    updates.push(`title = $${paramIndex++}`)
    params.push(data.title)
  }
  if (data.status !== undefined) {
    updates.push(`status = $${paramIndex++}`)
    params.push(data.status)
  }
  if (data.complianceScore !== undefined) {
    updates.push(`"complianceScore" = $${paramIndex++}`)
    params.push(data.complianceScore)
  }
  if (data.maturityLevel !== undefined) {
    updates.push(`"maturityLevel" = $${paramIndex++}`)
    params.push(data.maturityLevel)
  }
  if (data.completedAt !== undefined) {
    updates.push(`"completedAt" = $${paramIndex++}`)
    params.push(data.completedAt)
  }

  updates.push(`"updatedAt" = $${paramIndex++}`)
  params.push(new Date())

  params.push(id)

  await query(`UPDATE assessments SET ${updates.join(", ")} WHERE id = $${paramIndex}`, params)
}

// Answers functions
export async function getAnswersByAssessment(assessmentId: string): Promise<Answer[]> {
  const rows = await queryAll<any>(
    `SELECT * FROM answers WHERE "assessmentId" = $1`,
    [assessmentId]
  )
  return rows.map(rowToAnswer)
}

export async function getAnswerByAssessmentAndQuestion(
  assessmentId: string,
  questionId: string
): Promise<Answer | null> {
  const row = await queryOne<any>(
    `SELECT * FROM answers WHERE "assessmentId" = $1 AND "questionId" = $2`,
    [assessmentId, questionId]
  )
  return row ? rowToAnswer(row) : null
}

export interface CreateAnswerData {
  assessmentId: string
  questionId: string
  value: string
  textValue?: string | null
  score?: number | null
}

export async function createOrUpdateAnswer(data: CreateAnswerData): Promise<Answer> {
  const id = generateId()
  const now = new Date()

  // Use PostgreSQL ON CONFLICT for upsert
  await query(
    `INSERT INTO answers (id, "assessmentId", "questionId", value, "textValue", score, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT ("assessmentId", "questionId")
     DO UPDATE SET value = $4, "textValue" = $5, score = $6, "updatedAt" = $8`,
    [
      id,
      data.assessmentId,
      data.questionId,
      data.value,
      data.textValue || null,
      data.score || null,
      now,
      now,
    ]
  )

  const answer = await getAnswerByAssessmentAndQuestion(data.assessmentId, data.questionId)
  if (!answer) throw new Error("Failed to create/update answer")
  return answer
}

// Get completed assessments with user info for the widget
export async function getCompletedAssessmentsWithUsers(limit = 10): Promise<Array<{
  assessmentId: string
  userId: string
  userName: string | null
  userEmail: string
  companyName: string | null
  companyLogo: string | null
  isoStandardName: string
  complianceScore: number | null
  completedAt: Date | null
}>> {
  const rows = await queryAll<any>(
    `SELECT 
      a.id as "assessmentId",
      a."userId",
      u.name as "userName",
      u.email as "userEmail",
      l."companyName",
      l."companyLogo",
      s.name as "isoStandardName",
      a."complianceScore",
      a."completedAt"
    FROM assessments a
    JOIN users u ON a."userId" = u.id
    LEFT JOIN leads l ON l."userId" = u.id
    JOIN iso_standards s ON a."isoStandardId" = s.id
    WHERE a.status = 'COMPLETED' AND a."completedAt" IS NOT NULL
    ORDER BY a."completedAt" DESC
    LIMIT $1`,
    [limit]
  )

  return rows.map((row) => ({
    assessmentId: row.assessmentId,
    userId: row.userId,
    userName: row.userName,
    userEmail: row.userEmail,
    companyName: row.companyName,
    companyLogo: row.companyLogo,
    isoStandardName: row.isoStandardName,
    complianceScore: row.complianceScore ? parseFloat(row.complianceScore) : null,
    completedAt: row.completedAt ? new Date(row.completedAt) : null,
  }))
}
