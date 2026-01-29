/**
 * Custom NextAuth Adapter for PostgreSQL
 * Replaces PrismaAdapter with direct PostgreSQL queries
 */

import type {
  Adapter,
  AdapterUser,
  AdapterSession,
  VerificationToken,
  AdapterAccount,
} from "next-auth/adapters"
import {
  getUserById,
  getUserByEmail,
  createUser,
  updateUser,
  getAccountByProvider,
  createAccount,
  deleteAccount,
  getSessionByToken,
  createSession,
  deleteSession,
  deleteSessionByToken,
  getVerificationToken,
  createVerificationToken,
  deleteVerificationToken,
  type User,
} from "./db-helpers"
import { generateId } from "./db-helpers"

export function CustomAdapter(): Adapter {
  return {
    async createUser(user: any) {
      const newUser = await createUser({
        email: user.email,
        name: user.name || undefined,
        role: "USER",
      })
      return {
        id: newUser.id,
        email: newUser.email,
        emailVerified: newUser.emailVerified,
        name: newUser.name,
        image: newUser.image,
      } as AdapterUser
    },

    async getUser(id: string) {
      const user = await getUserById(id)
      if (!user) return null
      return {
        id: user.id,
        email: user.email,
        emailVerified: user.emailVerified,
        name: user.name,
        image: user.image,
      } as AdapterUser
    },

    async getUserByEmail(email: string) {
      const user = await getUserByEmail(email)
      if (!user) return null
      return {
        id: user.id,
        email: user.email,
        emailVerified: user.emailVerified,
        name: user.name,
        image: user.image,
      } as AdapterUser
    },

    async getUserByAccount({ providerAccountId, provider }: any) {
      const account = await getAccountByProvider(provider, providerAccountId)
      if (!account) return null
      const user = await getUserById(account.userId)
      if (!user) return null
      return {
        id: user.id,
        email: user.email,
        emailVerified: user.emailVerified,
        name: user.name,
        image: user.image,
      } as AdapterUser
    },

    async updateUser(user: any) {
      if (!user.id) throw new Error("User ID is required")
      await updateUser(user.id, {
        email: user.email,
        name: user.name || undefined,
      })
      const updated = await getUserById(user.id)
      if (!updated) throw new Error("User not found after update")
      return {
        id: updated.id,
        email: updated.email,
        emailVerified: updated.emailVerified,
        name: updated.name,
        image: updated.image,
      } as AdapterUser
    },

    async linkAccount(account: any) {
      await createAccount({
        userId: account.userId,
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        refresh_token: account.refresh_token || null,
        access_token: account.access_token || null,
        expires_at: account.expires_at || null,
        token_type: account.token_type || null,
        scope: account.scope || null,
        id_token: account.id_token || null,
        session_state: account.session_state || null,
      })
      return account
    },

    async unlinkAccount({ providerAccountId, provider }: any) {
      const account = await getAccountByProvider(provider, providerAccountId)
      if (account) {
        await deleteAccount(account.id)
      }
    },

    async createSession({ sessionToken, userId, expires }: any) {
      const session = await createSession({
        sessionToken,
        userId,
        expires,
      })
      return {
        sessionToken: session.sessionToken,
        userId: session.userId,
        expires: session.expires,
      } as AdapterSession
    },

    async getSessionAndUser(sessionToken: string) {
      const session = await getSessionByToken(sessionToken)
      if (!session) return null
      const user = await getUserById(session.userId)
      if (!user) return null
      return {
        session: {
          sessionToken: session.sessionToken,
          userId: session.userId,
          expires: session.expires,
        } as AdapterSession,
        user: {
          id: user.id,
          email: user.email,
          emailVerified: user.emailVerified,
          name: user.name,
          image: user.image,
        } as AdapterUser,
      }
    },

    async updateSession({ sessionToken, ...data }: any) {
      // For simplicity, delete and recreate
      const session = await getSessionByToken(sessionToken)
      if (!session) return null
      await deleteSession(session.id)
      if (data.expires || data.userId) {
        const newSession = await createSession({
          sessionToken,
          userId: data.userId || session.userId,
          expires: data.expires || session.expires,
        })
        return {
          sessionToken: newSession.sessionToken,
          userId: newSession.userId,
          expires: newSession.expires,
        } as AdapterSession
      }
      return null
    },

    async deleteSession(sessionToken: string) {
      await deleteSessionByToken(sessionToken)
    },

    async createVerificationToken({ identifier, token, expires }: any) {
      const vt = await createVerificationToken({
        identifier,
        token,
        expires,
      })
      return vt as VerificationToken
    },

    async useVerificationToken({ identifier, token }: any) {
      const vt = await getVerificationToken(identifier, token)
      if (!vt) return null
      await deleteVerificationToken(identifier, token)
      return vt as VerificationToken
    },
  }
}

