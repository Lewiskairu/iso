"use client"

import { Settings } from "lucide-react"
import { useRouter } from "next/navigation"

export function ProfileEditModal() {
  const router = useRouter()

  return (
    <div
      className="flex w-full cursor-pointer items-center px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        router.push('/profile')
      }}
    >
      <Settings className="mr-2 h-4 w-4" />
      <span>Settings & Profile</span>
    </div>
  )
}
