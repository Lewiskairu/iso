"use client"

import { ChevronLeft, ChevronRight, Building2, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useRightSidebar } from "./RightSidebarContext"
import { useEffect } from "react"

interface SelfEvaluatedBusiness {
  assessmentId: string
  userId: string
  userName: string | null
  userEmail: string
  companyName: string | null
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
      <div className="flex flex-col h-full">
        {/* Header with collapse button */}
        <div className="flex items-center justify-between p-4 border-b">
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

        {/* Content */}
        {!isCollapsed && (
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {businesses.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                No completed evaluations yet
              </div>
            ) : (
              businesses.map((business) => (
                <Card key={business.assessmentId} className="shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">
                      {business.companyName || business.userName || business.userEmail}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {business.isoStandardName}
                    </div>
                    {business.complianceScore !== null && (
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-semibold text-green-600">
                          {business.complianceScore.toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {business.completedAt && (
                      <div className="text-xs text-gray-500 dark:text-gray-500">
                        {new Date(business.completedAt).toLocaleDateString()}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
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
