/**
 * Database Helper Functions for Messages
 */

import { query, queryOne, queryAll } from "./db"
import { generateId } from "./db-helpers"

export interface Message {
  id: string
  leadId: string
  senderId: string
  senderRole: string
  message: string
  isInternal: boolean
  readAt: Date | null
  createdAt: Date
}

export interface CreateMessageData {
  leadId: string
  senderId: string
  senderRole: string
  message: string
  isInternal?: boolean
}

function rowToMessage(row: any): Message | null {
  if (!row) return null
  return {
    id: row.id,
    leadId: row.leadId,
    senderId: row.senderId,
    senderRole: row.senderRole,
    message: row.message,
    isInternal: row.isInternal || false,
    readAt: row.readAt ? new Date(row.readAt) : null,
    createdAt: new Date(row.createdAt),
  }
}

export async function getMessagesByLeadId(leadId: string): Promise<Message[]> {
  const rows = await queryAll<any>(
    `SELECT * FROM messages WHERE "leadId" = $1 ORDER BY "createdAt" ASC`,
    [leadId]
  )
  return rows.map(rowToMessage).filter((m): m is Message => m !== null)
}

export async function getMessageById(id: string): Promise<Message | null> {
  const row = await queryOne<any>(`SELECT * FROM messages WHERE id = $1`, [id])
  return rowToMessage(row)
}

export async function createMessage(data: CreateMessageData): Promise<Message> {
  const id = generateId()
  const now = new Date()

  await query(
    `INSERT INTO messages (id, "leadId", "senderId", "senderRole", message, "isInternal", "createdAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      data.leadId,
      data.senderId,
      data.senderRole,
      data.message,
      data.isInternal || false,
      now,
    ]
  )

  // Update lead's lastMessageAt and increment unread count for recipient
  await query(
    `UPDATE leads 
     SET "lastMessageAt" = $1, 
         "unreadMessagesCount" = "unreadMessagesCount" + 1
     WHERE id = $2`,
    [now, data.leadId]
  )

  const message = await getMessageById(id)
  if (!message) throw new Error("Failed to create message")
  return message
}

export async function markMessageAsRead(messageId: string): Promise<void> {
  await query(
    `UPDATE messages SET "readAt" = $1 WHERE id = $2 AND "readAt" IS NULL`,
    [new Date(), messageId]
  )
}

export async function markLeadMessagesAsRead(leadId: string, userId: string): Promise<void> {
  await query(
    `UPDATE messages 
     SET "readAt" = $1 
     WHERE "leadId" = $2 AND "senderId" != $3 AND "readAt" IS NULL`,
    [new Date(), leadId, userId]
  )

  // Reset unread count
  await query(
    `UPDATE leads SET "unreadMessagesCount" = 0 WHERE id = $1`,
    [leadId]
  )
}

