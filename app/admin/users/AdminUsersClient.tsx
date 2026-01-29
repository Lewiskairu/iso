"use client"

import { useState } from "react"
import UserEditModal from "@/components/admin/UserEditModal"
import { Button } from "@/components/ui/button"

interface AdminUsersClientProps {
  users: any[]
}

export default function AdminUsersClient({ users }: AdminUsersClientProps) {
  const [editUser, setEditUser] = useState<any>(null)
  const [userList, setUserList] = useState(users)

  const handleSave = async (form: any) => {
    const res = await fetch(`/api/admin/users/${editUser.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (!res.ok) throw new Error("Failed to update user")
    setUserList((prev) => prev.map((u) => (u.id === editUser.id ? { ...u, ...form } : u)))
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left p-2">Email</th>
              <th className="text-left p-2">Name</th>
              <th className="text-left p-2">Role</th>
              <th className="text-left p-2">Created</th>
              <th className="text-left p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {userList.map((user) => (
              <tr key={user.id} className="border-b">
                <td className="p-2">{user.email}</td>
                <td className="p-2">{user.name || "-"}</td>
                <td className="p-2">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${user.role === "ADMIN"
                        ? "bg-purple-100 text-purple-800"
                        : user.role === "PARTNER"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="p-2 text-sm text-gray-500">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="p-2">
                  <Button variant="outline" size="sm" onClick={() => setEditUser(user)}>
                    Edit
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editUser && (
        <UserEditModal
          user={editUser}
          open={!!editUser}
          onClose={() => setEditUser(null)}
          onSave={handleSave}
        />
      )}
    </>
  )
}
