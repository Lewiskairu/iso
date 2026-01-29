"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { User, LogOut } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProfileEditModal } from "@/components/auth/ProfileEditModal"
import { MobileSidebar } from "./MobileSidebar"

function CompanyAvatar() {
    const { data: session } = useSession()
    const [logo, setLogo] = React.useState<string | null>(null)

    const sessionImage = session?.user?.image

    React.useEffect(() => {
        async function fetchLogo() {
            if (sessionImage || logo) return

            try {
                const res = await fetch('/api/user/profile')
                if (res.ok) {
                    const data = await res.json()
                    const dbLogo = data.company?.logo || data.user?.image
                    if (dbLogo) setLogo(dbLogo)
                }
            } catch (err) {
                console.error('Failed to fetch logo:', err)
            }
        }
        fetchLogo()
    }, [sessionImage, logo])

    const displayLogo = sessionImage || logo
    if (displayLogo) {
        return (
            <div className="flex h-8 w-8 items-center justify-center rounded-full overflow-hidden border border-blue-200 dark:border-blue-800">
                <Image src={displayLogo} alt="Company Logo" width={32} height={32} className="object-cover" />
            </div>
        )
    }

    return (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold overflow-hidden border border-blue-200 dark:border-blue-800">
            {(session?.user?.name || "U").charAt(0).toUpperCase()}
        </div>
    )
}

interface DashboardHeaderProps {
    title: string
}

export default function DashboardHeader({ title }: DashboardHeaderProps) {
    const { data: session } = useSession()

    return (
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200/50 dark:border-gray-800/50 px-4 py-3 flex items-center justify-between shadow-sm transition-all">
            <div className="flex items-center gap-3">
                <MobileSidebar />
                <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300">
                    {title}
                </span>
            </div>

            <div className="flex items-center gap-2">
                <ThemeToggle />

                {session && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="relative flex items-center gap-2 h-10 px-2 rounded-full ml-1">
                                <CompanyAvatar />
                                <span className="hidden lg:inline text-xs font-medium text-gray-700 dark:text-gray-300">
                                    {(session?.user as any)?.companyName || session?.user?.name}
                                </span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none">{session.user?.name}</p>
                                    <p className="text-xs leading-none text-muted-foreground">
                                        {session.user?.email}
                                    </p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <ProfileEditModal />
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-600 dark:text-red-400 cursor-pointer" onClick={() => signOut({ callbackUrl: "/" })}>
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Log out</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </header>
    )
}
