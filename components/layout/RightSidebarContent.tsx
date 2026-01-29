"use client"

import { useState, useEffect } from "react"
import { Building2, TrendingUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import OptimizedAvatar from "@/components/OptimizedAvatar"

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

interface RightSidebarContentProps {
  businesses: SelfEvaluatedBusiness[]
}

export default function RightSidebarContent({ businesses }: RightSidebarContentProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (businesses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center px-4">
        <Building2 className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
        <p className="text-sm text-gray-500 dark:text-gray-400">No recent activity</p>
      </div>
    )
  }

  // Duplicate the list for seamless scrolling, with safety check
  const safeBusinesses = businesses || []
  const scrollingBusinesses = [...safeBusinesses, ...safeBusinesses, ...safeBusinesses]

  return (
    <div className="flex-1 overflow-hidden relative group/ticker">
      <div className="space-y-3 p-4 animate-sidebar-scroll group-hover/ticker:paused">
        {scrollingBusinesses.map((business, index) => (
          <Card
            key={`${business.assessmentId}-${index}`}
            className="overflow-hidden border-l-4 border-l-blue-500 hover:shadow-md transition-all duration-200 hover:scale-[1.02] bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-850"
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <OptimizedAvatar
                    src={business.companyLogo}
                    alt={`${business.companyName || business.userName || "Anonymous"} logo`}
                    fallback={business.companyName || business.userName || "?"}
                    size={48}
                    className="ring-2 ring-blue-100 dark:ring-blue-900"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm text-gray-900 dark:text-white truncate mb-1">
                    {business.companyName || business.userName || "Anonymous"}
                  </h4>

                  {/* ISO Standard Badge */}
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-2">
                    <TrendingUp className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                      {business.isoStandardName}
                    </span>
                  </div>

                  {/* Compliance Score */}
                  {business.complianceScore !== null && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-600 dark:text-gray-400">Compliance</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {business.complianceScore.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                          style={{ width: `${business.complianceScore}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Timestamp */}
                  {business.completedAt && mounted && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      {new Date(business.completedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <style jsx global>{`
        @keyframes sidebar-scroll {
          0% { transform: translateY(0); }
          100% { transform: translateY(-33.33%); }
        }
        .animate-sidebar-scroll {
          animation: sidebar-scroll ${Math.max(30, (businesses?.length || 0) * 5)}s linear infinite;
        }
        .paused {
          animation-play-state: paused !important;
        }
      `}</style>
    </div>
  )
}
