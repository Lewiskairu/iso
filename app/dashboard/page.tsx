import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import DisclaimerBanner from "@/components/DisclaimerBanner"
import { getUserAssessmentProgress, getComplianceScore, getImprovementTrends } from "@/lib/analytics-helpers"
import { queryOne } from "@/lib/db"
import { ErrorBoundary } from "@/components/ErrorBoundary"
import dynamic from "next/dynamic"
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton"

const UserDashboardClient = dynamic(() => import("./UserDashboardClient"), {
  loading: () => <DashboardSkeleton />,
  ssr: false
})

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/auth/signin")
  }

  const user = session.user
  const userId = user.id

  // Get analytics data
  const [assessmentProgress, complianceScore, improvementTrends, orderCount, certificationRequest] = await Promise.all([
    getUserAssessmentProgress(userId),
    getComplianceScore(userId),
    getImprovementTrends(userId),
    queryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM orders WHERE "userId" = $1 AND status = 'PAID'`,
      [userId]
    ),
    queryOne<{ status: string }>(
      `SELECT status FROM certification_requests WHERE "userId" = $1 ORDER BY "createdAt" DESC LIMIT 1`,
      [userId]
    )
  ])

  const inProgressCount = assessmentProgress.filter(a => a.status === 'IN_PROGRESS').length

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 overflow-x-hidden">
      <div className="container mx-auto px-4 py-8 max-w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user.name || user.email}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">ISO Compliance Hub Dashboard</p>
        </div>

        <DisclaimerBanner />

        <ErrorBoundary>
          <UserDashboardClient
            assessmentProgress={assessmentProgress}
            complianceScore={complianceScore}
            improvementTrends={improvementTrends}
            totalAssessments={assessmentProgress.length}
            inProgressCount={inProgressCount}
            purchaseCount={orderCount?.count || 0}
            certificationStatus={certificationRequest?.status || null}
          />
        </ErrorBoundary>
      </div>
    </div>
  )
}
