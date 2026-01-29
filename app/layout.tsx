import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import Providers from "@/components/providers/Providers"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import RightSidebarServer from "@/components/layout/RightSidebarServer"
import MainContent from "@/components/layout/MainContent"
import ThemeStyles from "@/components/ThemeStyles"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Kingdom Way Global Organisation - Redefining Business Excellence",
  description: "Recognizing Organisations that Lead with Integrity, Innovation, and Impact. The Kingdom Way Global Organisation assesses and recognizes excellence in ethical leadership and sustainable growth.",
}

import HeaderWrapper from "@/components/layout/HeaderWrapper"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeStyles />
        <Providers>
          <div className="min-h-screen flex flex-col overflow-x-hidden">
            <HeaderWrapper>
              <Header />
            </HeaderWrapper>
            <div className="flex flex-1 overflow-x-hidden">
              {/* Sidebar is now only included in admin layout, not globally */}
              <MainContent>{children}</MainContent>
              <RightSidebarServer />
            </div>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}
