import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { requireRole } from "@/lib/auth-helpers"
import { queryAll } from "@/lib/db"
import type { User } from "@/lib/db-helpers"
import dynamic from "next/dynamic"

const AdminUsersClient = dynamic(() => import("./AdminUsersClient"), { ssr: false })

export default async function AdminUsersPage() {
  await requireRole("ADMIN")

  const users = await queryAll<User>(
    `SELECT id, email, name, role, "createdAt" FROM users ORDER BY "createdAt" DESC`
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/admin" className="text-blue-600 hover:text-blue-700 mb-2 inline-block">
            ← Back to Admin
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
          <p className="text-gray-600 mt-2">View and manage user accounts</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Users ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {users.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No users found.</p>
            ) : (
              <AdminUsersClient users={users} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


