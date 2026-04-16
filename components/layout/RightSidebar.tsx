"use client"

import { ChevronLeft, ChevronRight, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRightSidebar } from "./RightSidebarContext"
import { useEffect } from "react"
import RightSidebarContent from "./RightSidebarContent"

interface SelfEvaluatedBusiness {
  assessmentId: string
  userId: string
  userName: string | null
  userEmail: string
  companyName: string | null
  companyLogo: string | null
  isoStandardName: string
  complianceScore: number | null
  completedAt: Date | null
}

interface RightSidebarProps {
  businesses: SelfEvaluatedBusiness[]
}

export default function RightSidebar({ businesses }: RightSidebarProps) {
  const { isCollapsed, setIsCollapsed } = useRightSidebar()
  // Collapse by default on mobile
  useEffect(() => {
    if (window.innerWidth < 1280) setIsCollapsed(true)
  }, [])

  return (
    <aside
      className={`fixed right-0 top-16 h-[calc(100vh-4rem)] border-l bg-white dark:bg-gray-900 transition-all duration-300 z-40
        ${isCollapsed ? "w-12" : "w-80"} block`}
    >
      <div className="flex flex-col h-full overflow-hidden">
        {/* Header with collapse button */}
        <div className="flex items-center justify-between p-4 border-b flex-shrink-0">
          {!isCollapsed && (
            <div className="flex items-center gap-2 flex-1">
              <Building2 className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              <h2 className="font-semibold text-gray-900 dark:text-white">Recent Evaluations</h2>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={isCollapsed ? "" : "ml-auto"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Auto-scrolling content — reuses the same ticker from the mobile FAB */}
        {!isCollapsed && (
          <div className="flex-1 overflow-hidden">
            <RightSidebarContent businesses={businesses} />
          </div>
        )}

        {/* Show icon when collapsed */}
        {isCollapsed && (
          <div className="flex items-center justify-center py-4">
            <Building2 className="h-5 w-5 text-gray-400 dark:text-gray-500" />
          </div>
        )}
      </div>
    </aside>
  )
}
