"use client"

import { useRightSidebar } from "./RightSidebarContext"

export default function MainContent({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useRightSidebar()

  return (
    <main
      className="flex-1 min-w-0 overflow-x-hidden transition-all duration-300"
    >
      {children}
    </main>
  )
}




