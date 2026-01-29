"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import SettingInput from "./SettingInput"
import ThemeCustomizer from "./ThemeCustomizer"
import type { SiteSetting } from "@/lib/db-helpers-settings"
import { Save, RotateCcw, Upload } from "lucide-react"

interface SettingsCategoryPanelProps {
  category: string
  settings: SiteSetting[]
  onSave: (updates: { key: string; value: string | null }[]) => Promise<void>
}

export default function SettingsCategoryPanel({ category, settings, onSave }: SettingsCategoryPanelProps) {
  const [localSettings, setLocalSettings] = useState<Record<string, string | null>>({})
  const [hasChanges, setHasChanges] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Initialize local state
  useEffect(() => {
    const initial: Record<string, string | null> = {}
    settings.forEach((setting) => {
      initial[setting.key] = setting.value
    })
    setLocalSettings(initial)
    setHasChanges(false)
  }, [settings])

  const handleSettingChange = (key: string, value: string | null) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }))
    setHasChanges(true)
    setError(null)
    setSuccess(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSuccess(false)

    try {
      const updates = Object.entries(localSettings).map(([key, value]) => ({
        key,
        value,
      }))
      await onSave(updates)
      setHasChanges(false)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err: any) {
      setError(err.message || "Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    const initial: Record<string, string | null> = {}
    settings.forEach((setting) => {
      initial[setting.key] = setting.value
    })
    setLocalSettings(initial)
    setHasChanges(false)
    setError(null)
    setSuccess(false)
  }

  const handleFileUpload = async (settingKey: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        handleSettingChange(settingKey, data.url)
      } else {
        setError(data.error || "Failed to upload file")
      }
    } catch (err: any) {
      setError("Failed to upload file")
    } finally {
      e.target.value = ""
    }
  }

  // Render file upload input for file type settings
  const renderFileUpload = (setting: SiteSetting) => {
    const currentValue = localSettings[setting.key] || ""
    const isImage = currentValue && (currentValue.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i) || currentValue.includes('/uploads/'))

    return (
      <div className="space-y-2">
        <Label htmlFor={setting.key} className="text-sm font-medium">
          {setting.label || setting.key}
          {setting.requiresRestart && (
            <span className="ml-2 text-xs text-amber-600 dark:text-amber-400">(Requires restart)</span>
          )}
        </Label>
        {setting.description && (
          <p className="text-xs text-gray-500 dark:text-gray-400">{setting.description}</p>
        )}
        <div className="space-y-3">
          <div className="flex gap-2">
            <Input
              type="file"
              id={`${setting.key}_upload`}
              accept="image/*"
              onChange={(e) => handleFileUpload(setting.key, e)}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => document.getElementById(`${setting.key}_upload`)?.click()}
              className="flex-shrink-0"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Image
            </Button>
            <Input
              id={setting.key}
              type="text"
              value={currentValue}
              onChange={(e) => handleSettingChange(setting.key, e.target.value || null)}
              placeholder="/path/to/image.png or upload above"
              className="dark:bg-gray-700 dark:border-gray-600"
            />
          </div>

          {/* Image Preview */}
          {isImage && currentValue && (
            <div className="border rounded-lg p-3 bg-gray-50 dark:bg-gray-800">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Preview:</p>
              <img
                src={currentValue}
                alt="Preview"
                className="max-w-full h-auto max-h-48 rounded shadow-md object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            </div>
          )}
        </div>
      </div>
    )
  }

  // Special handling for appearance category (theme customizer)
  if (category === "appearance") {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Appearance & Theme</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Customize the visual appearance of your platform</p>
        </div>
        <ThemeCustomizer />
        <Card>
          <CardHeader>
            <CardTitle>Other Appearance Settings</CardTitle>
            <CardDescription>Additional visual configuration options</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {settings
              .filter((s) => !s.key.startsWith("theme_"))
              .map((setting) =>
                setting.type === "file" ? (
                  <div key={setting.key}>{renderFileUpload(setting)}</div>
                ) : (
                  <SettingInput
                    key={setting.key}
                    setting={setting}
                    value={localSettings[setting.key] || null}
                    onChange={(value) => handleSettingChange(setting.key, value)}
                  />
                )
              )}
            {hasChanges && (
              <div className="flex gap-3 pt-4 border-t">
                <Button onClick={handleSave} disabled={saving}>
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                <Button variant="outline" onClick={handleReset} disabled={saving}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  // In the regular category panel
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
          {category.replace(/_/g, " ")}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Configure {category.replace(/_/g, " ")} settings
        </p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded">
          Settings saved successfully!
        </div>
      )}

      <Card>
        <CardContent className="pt-6 space-y-6">
          {settings.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No settings available in this category</p>
          ) : (
            settings.map((setting) => {
              // Currency and inventory settings special UI
              if (setting.key === "currency_code" || setting.key === "currency_symbol") {
                return (
                  <div key={setting.key} className="space-y-2">
                    <Label htmlFor={setting.key} className="text-sm font-medium">
                      {setting.label || (setting.key === "currency_code" ? "Currency Code" : "Currency Symbol")}
                    </Label>
                    <Input
                      id={setting.key}
                      type="text"
                      value={localSettings[setting.key] || ""}
                      onChange={(e) => handleSettingChange(setting.key, e.target.value || null)}
                      placeholder={setting.key === "currency_code" ? "e.g. USD, EUR" : "$, €"}
                      className="dark:bg-gray-700 dark:border-gray-600"
                    />
                    {setting.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">{setting.description}</p>
                    )}
                  </div>
                )
              }
              if (setting.key === "inventory_enabled") {
                return (
                  <div key={setting.key} className="space-y-2">
                    <Label htmlFor={setting.key} className="text-sm font-medium">Enable Inventory Management</Label>
                    <input
                      type="checkbox"
                      id={setting.key}
                      checked={localSettings[setting.key] === "true"}
                      onChange={(e) => handleSettingChange(setting.key, e.target.checked ? "true" : "false")}
                      className="h-4 w-4"
                    />
                    {setting.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">{setting.description}</p>
                    )}
                  </div>
                )
              }
              if (category === "general" && setting.key === "company_logo") {
                return <div key={setting.key}>{renderFileUpload(setting)}</div>
              }
              return setting.type === "file" ? (
                <div key={setting.key}>{renderFileUpload(setting)}</div>
              ) : (
                <SettingInput
                  key={setting.key}
                  setting={setting}
                  value={localSettings[setting.key] || null}
                  onChange={(value) => handleSettingChange(setting.key, value)}
                />
              )
            })
          )}
        </CardContent>
      </Card>

      {hasChanges && (
        <div className="sticky bottom-0 bg-white dark:bg-gray-900 border-t p-4 shadow-lg">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              You have unsaved changes
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleReset} disabled={saving}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

