"use client"

import Link from "next/link"
import Image from "next/image"
import { useSession, signOut } from "next-auth/react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { MobileSidebar } from "./MobileSidebar"
import { ThemeToggle } from "./ThemeToggle"
import { ShoppingCart } from "lucide-react"
import CartIcon from "./CartIcon"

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
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <MobileSidebar />
          <Link href="/" className="flex items-center space-x-3">
          {companyLogo && companyLogo !== "/logo.png" && (
            <Image
              src={companyLogo}
              alt={companyName}
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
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
              <Button
                variant="ghost"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="hidden sm:inline-flex"
              >
                Sign Out
              </Button>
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

