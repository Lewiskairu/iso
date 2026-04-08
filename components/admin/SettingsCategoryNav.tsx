"use client"

import { cn } from "@/lib/utils"
import {
  Settings,
  Globe,
  Users,
  Palette,
  Package,
  ShoppingCart,
  FileCheck,
  FileText,
  Bell,
  Shield,
  Plug,
  FileSearch,
} from "lucide-react"
import { useState } from "react"

export interface SettingsCategory {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  description: string
}

export const SETTINGS_CATEGORIES: SettingsCategory[] = [
  {
    id: "general",
    label: "General",
    icon: Globe,
    description: "Basic site configuration and branding",
  },
  {
    id: "users",
    label: "Users & Access",
    icon: Users,
    description: "User registration, roles, and authentication",
  },
  {
    id: "appearance",
    label: "Appearance & Theme",
    icon: Palette,
    description: "Visual design and theme customization",
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: Package,
    description: "Stock management and SKU settings",
  },
  {
    id: "ecommerce",
    label: "eCommerce",
    icon: ShoppingCart,
    description: "Payment, orders, and commerce settings",
  },
  {
    id: "iso_compliance",
    label: "ISO Compliance",
    icon: FileCheck,
    description: "ISO standards and compliance configuration",
  },
  {
    id: "documents",
    label: "Documents",
    icon: FileText,
    description: "File uploads and document management",
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    description: "Email, SMS, and alert settings",
  },
  {
    id: "security",
    label: "Security",
    icon: Shield,
    description: "Security policies and access controls",
  },
  {
    id: "integrations",
    label: "Integrations",
    icon: Plug,
    description: "Third-party service connections",
  },
  {
    id: "audit_logs",
    label: "Audit Logs",
    icon: FileSearch,
    description: "System activity and audit trail",
  },
]

interface SettingsCategoryNavProps {
  activeCategory: string
  onCategoryChange: (categoryId: string) => void
}

export default function SettingsCategoryNav({ activeCategory, onCategoryChange }: SettingsCategoryNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  // Sidebar content
  const sidebarContent = (
    <>
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Settings</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">System Configuration</p>
      </div>
      <nav className="p-2 space-y-1">
        {SETTINGS_CATEGORIES.map((category) => {
          const Icon = category.icon
          const isActive = activeCategory === category.id
          return (
            <button
              key={category.id}
              onClick={() => {
                onCategoryChange(category.id)
                setMobileOpen(false)
              }}
              className={cn(
                "w-full flex items-start gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors text-left",
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              )}
              title={category.description}
            >
              <Icon className={cn("w-5 h-5 flex-shrink-0 mt-0.5", isActive ? "text-primary" : "")} />
              <div className="flex-1 min-w-0">
                <div className="font-medium">{category.label}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">{category.description}</div>
              </div>
            </button>
          )
        })}
      </nav>
    </>
  )

  return (
    <>
      {/* Mobile menu button */}
      <div className="md:hidden p-2 border-b bg-white dark:bg-gray-900 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Settings</h2>
        <button
          className="p-2 rounded-md border border-gray-200 dark:border-gray-700"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Open sidebar"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
      {/* Sidebar for desktop */}
      <div className="hidden md:block w-64 flex-shrink-0 border-r bg-white dark:bg-gray-900 h-full">
        {sidebarContent}
      </div>
      {/* Sidebar drawer for mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div className="w-64 bg-white dark:bg-gray-900 border-r h-full shadow-lg animate-slide-in-left">
            {sidebarContent}
          </div>
          <div
            className="flex-1 bg-black/30"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          />
        </div>
      )}
    </>
  )
}







