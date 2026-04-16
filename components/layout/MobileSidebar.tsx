"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { X, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  FileText,
  ShoppingBag,
  Settings,
  Users,
  BarChart3,
  Package,
  FileCheck,
  Building2,
  FolderTree,
  LogOut,
} from "lucide-react"
import { signOut } from "next-auth/react"
import { cn } from "@/lib/utils"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const userNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Assessments",
    href: "/assessments",
    icon: FileText,
  },
  {
    title: "Products",
    href: "/products",
    icon: ShoppingBag,
  },
  {
    title: "Certification Request",
    href: "/certification/request",
    icon: FileCheck,
  },
  {
    title: "Nominate",
    href: "/nominate",
    icon: Users,
  },
]


const adminNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "ISO Standards",
    href: "/admin/standards",
    icon: Package,
  },
  {
    title: "Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    title: "Products",
    href: "/admin/products",
    icon: ShoppingBag,
  },
  {
    title: "Recommended Products",
    href: "/admin/products/recommended",
    icon: Package,
  },
  {
    title: "Categories",
    href: "/admin/categories",
    icon: FolderTree,
  },
  {
    title: "Leads",
    href: "/admin/leads",
    icon: Building2,
  },
  {
    title: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    title: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
  {
    title: "Terms & Conditions",
    href: "/admin/settings/terms",
    icon: FileText,
  },
  {
    title: "Manage Assessments",
    href: "/admin/assessments",
    icon: FileText,
  },
  {
    title: "Partners",
    href: "/admin/partners",
    icon: Package,
  },
  {
    title: "About",
    href: "/about",
    icon: FileText,
  },
  {
    title: "Manage About Us",
    href: "/admin/about-us",
    icon: FileText,
  },
  {
    title: "Nominations",
    href: "/admin/nominations",
    icon: Users,
  },
  {
    title: "Certification Requests",
    href: "/admin/certification-requests",
    icon: FileCheck,
  },
]

export function MobileSidebar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  // Default to USER role if not logged in
  const userRole = (session?.user as any)?.role || "USER"
  const isAdmin = userRole === "ADMIN"
  const isAdminPage = pathname?.startsWith("/admin")
  const navItems = isAdminPage ? adminNavItems : userNavItems

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(true)}
      >
        <Menu className="h-6 w-6" />
        <span className="sr-only">Open menu</span>
      </Button>

      {/* Mobile sidebar overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50"
          onClick={() => setIsOpen(false)}
        >
          <div className="fixed inset-0 bg-black/50" />
          <div
            className="fixed top-0 left-0 z-50 w-72 max-w-full h-screen bg-white dark:bg-gray-900 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="font-semibold">Menu</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-6 w-6" />
                </Button>
              </div>

              {/* Navigation */}
              <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {isAdmin && (
                  <div className="mb-4 pb-4 border-b">
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 px-3">
                      {isAdminPage ? "Admin Section" : "User Section"}
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href="/dashboard"
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "flex-1 text-center px-3 py-2 text-xs font-medium rounded-md transition-colors",
                          !isAdminPage
                            ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                        )}
                      >
                        User
                      </Link>
                      <Link
                        href="/admin"
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "flex-1 text-center px-3 py-2 text-xs font-medium rounded-md transition-colors",
                          isAdminPage
                            ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                        )}
                      >
                        Admin
                      </Link>
                    </div>
                  </div>
                )}

                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.title}</span>
                    </Link>
                  )
                })}
                
                <div className="pt-4 mt-8 border-t border-gray-200 dark:border-gray-800">
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="flex w-full items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                    >
                      <LogOut className="h-5 w-5" />
                      <span>Log out</span>
                    </button>
                </div>
              </nav>
            </div>
          </div>
        </div>
      )}
    </>
  )
}


