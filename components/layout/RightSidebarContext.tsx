"use client"

import { createContext, useContext, useState, ReactNode } from "react"

interface RightSidebarContextType {
  isCollapsed: boolean
  setIsCollapsed: (collapsed: boolean) => void
  isMobileOpen: boolean
  setIsMobileOpen: (open: boolean) => void
}

const RightSidebarContext = createContext<RightSidebarContextType | undefined>(undefined)

export function RightSidebarProvider({ children }: { children: ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  return (
    <RightSidebarContext.Provider value={{ isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }}>
      {children}
    </RightSidebarContext.Provider>
  )
}

export function useRightSidebar() {
  const context = useContext(RightSidebarContext)
  if (context === undefined) {
    throw new Error("useRightSidebar must be used within a RightSidebarProvider")
  }
  return context
}








