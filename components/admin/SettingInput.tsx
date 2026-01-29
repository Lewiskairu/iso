"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import type { SiteSetting } from "@/lib/db-helpers-settings"

interface SettingInputProps {
  setting: SiteSetting
  value: string | null
  onChange: (value: string | null) => void
  error?: string
}

export default function SettingInput({ setting, value, onChange, error }: SettingInputProps) {
  const handleChange = (newValue: string | null) => {
    onChange(newValue)
  }

  const renderInput = () => {
    switch (setting.type) {
      case "boolean":
        const boolValue = value === "true" || value === "1"
        return (
          <div className="flex items-center gap-2">
            <Checkbox
              id={setting.key}
              checked={boolValue}
              onCheckedChange={(checked) => handleChange(checked ? "true" : "false")}
            />
            <Label htmlFor={setting.key} className="cursor-pointer">
              {boolValue ? "Enabled" : "Disabled"}
            </Label>
          </div>
        )

      case "number":
        return (
          <Input
            id={setting.key}
            type="number"
            value={value || ""}
            onChange={(e) => handleChange(e.target.value || null)}
            className="dark:bg-gray-700 dark:border-gray-600"
          />
        )

      case "text":
        return (
          <Textarea
            id={setting.key}
            value={value || ""}
            onChange={(e) => handleChange(e.target.value || null)}
            rows={3}
            className="dark:bg-gray-700 dark:border-gray-600"
          />
        )

      case "json":
        try {
          const jsonValue = value ? JSON.parse(value) : null
          return (
            <Textarea
              id={setting.key}
              value={value || ""}
              onChange={(e) => handleChange(e.target.value || null)}
              rows={4}
              className="font-mono text-sm dark:bg-gray-700 dark:border-gray-600"
              placeholder='["value1", "value2"]'
            />
          )
        } catch {
          return (
            <Textarea
              id={setting.key}
              value={value || ""}
              onChange={(e) => handleChange(e.target.value || null)}
              rows={4}
              className="font-mono text-sm dark:bg-gray-700 dark:border-gray-600 border-red-300"
              placeholder='["value1", "value2"]'
            />
          )
        }

      case "file":
        return (
          <div className="space-y-2">
            <Input
              id={setting.key}
              type="text"
              value={value || ""}
              onChange={(e) => handleChange(e.target.value || null)}
              placeholder="/path/to/file.png"
              className="dark:bg-gray-700 dark:border-gray-600"
            />
            {value && (
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Current: {value}
              </div>
            )}
          </div>
        )

      default:
        return (
          <Input
            id={setting.key}
            type="text"
            value={value || ""}
            onChange={(e) => handleChange(e.target.value || null)}
            className="dark:bg-gray-700 dark:border-gray-600"
          />
        )
    }
  }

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
      {renderInput()}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}

