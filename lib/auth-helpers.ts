import { getServerSession } from "next-auth"
import { authOptions } from "./auth"
import type { UserRole } from "./db-helpers"
import { redirect } from "next/navigation"

export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  return session?.user || null
}

export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/auth/signin")
  }
  return user
}

export async function requireRole(role: UserRole | UserRole[]) {
  const user = await requireAuth()
  const allowedRoles = Array.isArray(role) ? role : [role]
  
  if (!allowedRoles.includes(user.role)) {
    redirect("/dashboard")
  }
  
  return user
}

