"use client"

import { usePathname } from "next/navigation"

export default function HeaderWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const isAdmin = pathname?.startsWith("/admin")

    if (isAdmin) return null

    return <>{children}</>
}
