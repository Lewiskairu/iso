"use client"

import Link from "next/link"
import Image from "next/image"
import { useSession, signOut } from "next-auth/react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { MobileSidebar } from "./MobileSidebar"
import { ThemeToggle } from "./ThemeToggle"
import CartIcon from "@/components/cart/CartIcon"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProfileEditModal } from "@/components/auth/ProfileEditModal"
import { LogOut, User } from "lucide-react"
interface HeaderClientProps {
  companyName: string
  companyLogo: string
}

export default function HeaderClient({ companyName, companyLogo }: HeaderClientProps) {
  const { data: session } = useSession()
  const pathname = usePathname()

  // Don't show header on auth pages
  if (pathname?.startsWith("/auth")) {
    return null
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 dark:bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-gray-900/60">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <MobileSidebar />
          <Link href="/" className="flex items-center space-x-3">
            {companyLogo && companyLogo !== "/logo.png" && (
              <Image
                src={companyLogo}
                alt={companyName}
                width={64}
                height={64}
                className="h-16 w-16 object-contain"
              />
            )}
            <span className="text-xl font-bold text-gray-900 dark:text-white">{companyName}</span>
          </Link>
        </div>

        <nav className="flex items-center space-x-2">
          {session ? (
            <>
              <div className="hidden md:flex items-center space-x-2">
                <Link href="/dashboard">
                  <Button
                    variant="ghost"
                    className={pathname === "/dashboard" || (pathname?.startsWith("/dashboard") && !pathname?.startsWith("/admin")) ? "bg-gray-100 dark:bg-gray-800" : ""}
                  >
                    Dashboard
                  </Button>
                </Link>
                <Link href="/products">
                  <Button
                    variant="ghost"
                    className={pathname === "/products" ? "bg-gray-100 dark:bg-gray-800" : ""}
                  >
                    Products
                  </Button>
                </Link>
                <Link href="/about">
                  <Button
                    variant="ghost"
                    className={pathname === "/about" ? "bg-gray-100 dark:bg-gray-800" : ""}
                  >
                    About
                  </Button>
                </Link>
                {(session.user as any)?.role === "ADMIN" && (
                  <Link href="/admin">
                    <Button variant="ghost" className={pathname?.startsWith("/admin") ? "bg-gray-100 dark:bg-gray-800" : ""}>
                      Admin
                    </Button>
                  </Link>
                )}
              </div>
              <CartIcon />
              <ThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative flex items-center gap-2 h-10 px-2 rounded-full ml-1">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold overflow-hidden border border-blue-200 dark:border-blue-800">
                        {session.user?.image ? (
                            <Image src={session.user.image} alt="Logo" width={32} height={32} className="object-cover" />
                        ) : (
                            (session?.user?.name || "U").charAt(0).toUpperCase()
                        )}
                    </div>
                    <span className="hidden lg:inline text-xs font-medium text-gray-700 dark:text-gray-300">
                        {(session?.user as any)?.companyName || session?.user?.name || "User"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{session.user?.name}</p>
                          <p className="text-xs leading-none text-muted-foreground">{session.user?.email}</p>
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
            </>
          ) : (
            <>
              <ThemeToggle />
              <Link href="/auth/signin">
                <Button variant="ghost" className="hidden sm:inline-flex">Sign In</Button>
              </Link>
              <Link href="/auth/signup">
                <Button className="hidden sm:inline-flex">Sign Up</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

