"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import SettingsCategoryNav, { SETTINGS_CATEGORIES } from "@/components/admin/SettingsCategoryNav"
import SettingsCategoryPanel from "@/components/admin/SettingsCategoryPanel"
import type { SiteSetting } from "@/lib/db-helpers-settings"

export default function AdminSettingsPage() {
  const { data: session, status } = useSession()
  const [activeCategory, setActiveCategory] = useState("general")
  const [settingsByCategory, setSettingsByCategory] = useState<Record<string, SiteSetting[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/auth/signin")
    }
    if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") {
      redirect("/dashboard")
    }
  }, [session, status])

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/site-settings?byCategory=true")
      const data = await response.json()

      if (data.error) {
        setError(data.error)
        return
      }

      setSettingsByCategory(data.settingsByCategory || {})
    } catch (err: any) {
      setError("Failed to load settings")
      console.error("Error fetching settings:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (updates: { key: string; value: string | null }[]) => {
    try {
      const response = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to save settings")
      }

      // Refresh settings after save
      await fetchSettings()
    } catch (err: any) {
      throw err
    }
  }

  if (loading || status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading settings...</p>
        </div>
      </div>
    )
  }

  const currentSettings = settingsByCategory[activeCategory] || []
  const categoryInfo = SETTINGS_CATEGORIES.find((c) => c.id === activeCategory)

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      <SettingsCategoryNav activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
      <div className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-6 py-8 max-w-5xl">
          {error && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded">
              {error}
            </div>
          )}
          <SettingsCategoryPanel
            category={activeCategory}
            settings={currentSettings}
            onSave={handleSave}
          />
        </div>
      </div>
    </div>
  )
}







