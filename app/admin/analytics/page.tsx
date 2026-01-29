import { requireRole } from "@/lib/auth-helpers"
import { getSystemStats, getUserGrowthData, getAssessmentOverview, getLeadMetrics } from "@/lib/analytics-helpers"
import dynamic from "next/dynamic"

const AdminAnalyticsClient = dynamic(() => import("./AdminAnalyticsClient"), {
  loading: () => <div className="h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
})

export const metadata = {
  title: "Analytics | Admin Dashboard",
  description: "System-wide analytics and metrics"
}

export default async function AdminAnalyticsPage() {
  await requireRole("ADMIN")

  const [systemStats, userGrowth, assessmentOverview, leadMetrics] = await Promise.all([
    getSystemStats(),
    getUserGrowthData(6),
    getAssessmentOverview(),
    getLeadMetrics()
  ])

  return (
    <AdminAnalyticsClient
      systemStats={systemStats}
      userGrowth={userGrowth}
      assessmentOverview={assessmentOverview}
      leadMetrics={leadMetrics}
    />
  )
}
