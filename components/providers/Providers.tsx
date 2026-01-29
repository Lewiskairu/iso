"use client"

import SessionProvider from "./SessionProvider"
import { ThemeProvider } from "@/components/ThemeProvider"
import { RightSidebarProvider } from "@/components/layout/RightSidebarContext"
import { CartProvider } from "@/components/cart/CartProvider"

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="iso-theme">
      <SessionProvider>
        <RightSidebarProvider>
          <CartProvider>{children}</CartProvider>
        </RightSidebarProvider>
      </SessionProvider>
    </ThemeProvider>
  )
}


