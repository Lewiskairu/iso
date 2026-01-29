"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

interface ThemeSettings {
  primaryColor: string
  primaryHoverColor: string
  primarySoftColor: string
  backgroundColor: string
  successColor: string
  accentColor: string
  errorColor: string
}

interface ThemeCustomizerProps {
  onSave?: () => void
}

export default function ThemeCustomizer({ onSave }: ThemeCustomizerProps) {
  const [theme, setTheme] = useState<ThemeSettings>({
    primaryColor: "#475569", // Slate Blue
    primaryHoverColor: "#334155", // Darker Slate
    primarySoftColor: "#F1F5F9", // Light Slate
    backgroundColor: "#FAFBFC", // Warm Off-White
    successColor: "#0F766E", // Professional Teal
    accentColor: "#7C3AED", // Muted Purple (NOT yellow/amber)
    errorColor: "#DC2626", // Red
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    fetchTheme()
  }, [])

  const fetchTheme = async () => {
    try {
      const response = await fetch("/api/theme")
      const data = await response.json()
      if (data.theme) {
        setTheme(data.theme)
      }
    } catch (error) {
      console.error("Error fetching theme:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)

    try {
      const response = await fetch("/api/theme", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(theme),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage({ type: "success", text: "Theme updated successfully! Page will reload..." })
        // Reload page after 1 second to apply new theme
        setTimeout(() => {
          window.location.reload()
        }, 1000)
        onSave?.()
      } else {
        setMessage({ type: "error", text: data.error || "Failed to update theme" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to update theme" })
    } finally {
      setSaving(false)
    }
  }

  const applyPreset = (preset: "slate" | "navy" | "charcoal") => {
    const presets = {
      slate: {
        primaryColor: "#475569", // Slate Blue
        primaryHoverColor: "#334155", // Darker Slate
        primarySoftColor: "#F1F5F9", // Light Slate
        backgroundColor: "#FAFBFC", // Warm Off-White
        successColor: "#0F766E", // Professional Teal
        accentColor: "#7C3AED", // Muted Purple (NOT yellow)
        errorColor: "#DC2626", // Red
      },
      navy: {
        primaryColor: "#1E40AF", // Deep Navy
        primaryHoverColor: "#1E3A8A", // Darker Navy
        primarySoftColor: "#EFF6FF", // Light Blue Tint
        backgroundColor: "#FCFCFC", // Pure White with slight warmth
        successColor: "#047857", // Sage Green
        accentColor: "#9333EA", // Soft Purple (NOT yellow)
        errorColor: "#DC2626", // Red
      },
      charcoal: {
        primaryColor: "#374151",
        primaryHoverColor: "#1F2937",
        primarySoftColor: "#F9FAFB",
        backgroundColor: "#FFFFFF",
        successColor: "#059669",
        accentColor: "#6366F1",
        errorColor: "#DC2626",
      },
    }

    setTheme(presets[preset])
  }

  if (loading) {
    return <div className="text-center py-4">Loading theme settings...</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Theme Colors</CardTitle>
        <CardDescription>
          Customize your site&apos;s color scheme. Changes apply immediately after saving.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {message && (
          <div
            className={`mb-4 p-4 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                : "bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-400"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Preset Buttons */}
        <div className="mb-6">
          <Label className="mb-2 block">Quick Presets</Label>
          <div className="flex gap-2 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyPreset("slate")}
              disabled={saving}
            >
              Slate Blue
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyPreset("navy")}
              disabled={saving}
            >
              Warm Navy
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyPreset("charcoal")}
              disabled={saving}
            >
              Charcoal
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {/* Primary Colors */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="primaryColor">Primary Color</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="primaryColor"
                  type="color"
                  value={theme.primaryColor}
                  onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                  className="h-10 w-20 p-1 cursor-pointer"
                  disabled={saving}
                />
                <Input
                  type="text"
                  value={theme.primaryColor}
                  onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                  className="flex-1 font-mono text-sm"
                  disabled={saving}
                />
              </div>
              <div
                className="mt-2 h-8 rounded border border-gray-200"
                style={{ backgroundColor: theme.primaryColor }}
              />
            </div>

            <div>
              <Label htmlFor="primaryHoverColor">Primary Hover</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="primaryHoverColor"
                  type="color"
                  value={theme.primaryHoverColor}
                  onChange={(e) => setTheme({ ...theme, primaryHoverColor: e.target.value })}
                  className="h-10 w-20 p-1 cursor-pointer"
                  disabled={saving}
                />
                <Input
                  type="text"
                  value={theme.primaryHoverColor}
                  onChange={(e) => setTheme({ ...theme, primaryHoverColor: e.target.value })}
                  className="flex-1 font-mono text-sm"
                  disabled={saving}
                />
              </div>
              <div
                className="mt-2 h-8 rounded border border-gray-200"
                style={{ backgroundColor: theme.primaryHoverColor }}
              />
            </div>
          </div>

          {/* Background & Soft Colors */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="backgroundColor">Background Color</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="backgroundColor"
                  type="color"
                  value={theme.backgroundColor}
                  onChange={(e) => setTheme({ ...theme, backgroundColor: e.target.value })}
                  className="h-10 w-20 p-1 cursor-pointer"
                  disabled={saving}
                />
                <Input
                  type="text"
                  value={theme.backgroundColor}
                  onChange={(e) => setTheme({ ...theme, backgroundColor: e.target.value })}
                  className="flex-1 font-mono text-sm"
                  disabled={saving}
                />
              </div>
              <div
                className="mt-2 h-8 rounded border border-gray-200"
                style={{ backgroundColor: theme.backgroundColor }}
              />
            </div>

            <div>
              <Label htmlFor="primarySoftColor">Primary Soft (Tint)</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="primarySoftColor"
                  type="color"
                  value={theme.primarySoftColor}
                  onChange={(e) => setTheme({ ...theme, primarySoftColor: e.target.value })}
                  className="h-10 w-20 p-1 cursor-pointer"
                  disabled={saving}
                />
                <Input
                  type="text"
                  value={theme.primarySoftColor}
                  onChange={(e) => setTheme({ ...theme, primarySoftColor: e.target.value })}
                  className="flex-1 font-mono text-sm"
                  disabled={saving}
                />
              </div>
              <div
                className="mt-2 h-8 rounded border border-gray-200"
                style={{ backgroundColor: theme.primarySoftColor }}
              />
            </div>
          </div>

          {/* Status Colors */}
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="successColor">Success Color</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="successColor"
                  type="color"
                  value={theme.successColor}
                  onChange={(e) => setTheme({ ...theme, successColor: e.target.value })}
                  className="h-10 w-20 p-1 cursor-pointer"
                  disabled={saving}
                />
                <Input
                  type="text"
                  value={theme.successColor}
                  onChange={(e) => setTheme({ ...theme, successColor: e.target.value })}
                  className="flex-1 font-mono text-sm"
                  disabled={saving}
                />
              </div>
              <div
                className="mt-2 h-8 rounded border border-gray-200"
                style={{ backgroundColor: theme.successColor }}
              />
            </div>

            <div>
              <Label htmlFor="accentColor">Accent/CTA Color</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="accentColor"
                  type="color"
                  value={theme.accentColor}
                  onChange={(e) => setTheme({ ...theme, accentColor: e.target.value })}
                  className="h-10 w-20 p-1 cursor-pointer"
                  disabled={saving}
                />
                <Input
                  type="text"
                  value={theme.accentColor}
                  onChange={(e) => setTheme({ ...theme, accentColor: e.target.value })}
                  className="flex-1 font-mono text-sm"
                  disabled={saving}
                />
              </div>
              <div
                className="mt-2 h-8 rounded border border-gray-200"
                style={{ backgroundColor: theme.accentColor }}
              />
            </div>

            <div>
              <Label htmlFor="errorColor">Error Color</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="errorColor"
                  type="color"
                  value={theme.errorColor}
                  onChange={(e) => setTheme({ ...theme, errorColor: e.target.value })}
                  className="h-10 w-20 p-1 cursor-pointer"
                  disabled={saving}
                />
                <Input
                  type="text"
                  value={theme.errorColor}
                  onChange={(e) => setTheme({ ...theme, errorColor: e.target.value })}
                  className="flex-1 font-mono text-sm"
                  disabled={saving}
                />
              </div>
              <div
                className="mt-2 h-8 rounded border border-gray-200"
                style={{ backgroundColor: theme.errorColor }}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t">
          <Button onClick={handleSave} disabled={saving} className="w-full md:w-auto">
            {saving ? "Saving..." : "Save Theme Colors"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

