"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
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
]

export default function Sidebar() {
  const pathname = usePathname()

  // Always show sidebar for all users
  const isAdminPage = pathname?.startsWith("/admin")
  const navItems = isAdminPage ? adminNavItems : userNavItems

  return (
    <aside className="w-64 flex-shrink-0 border-r bg-white dark:bg-gray-900">
      <nav className="flex flex-col space-y-1 p-4 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
        {/* Show section switcher for admin users */}
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")

          return (
            <Link
              key={item.href}
              href={item.href}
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
    </aside>
  )
}
