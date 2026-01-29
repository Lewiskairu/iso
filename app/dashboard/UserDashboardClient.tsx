"use client"

import { FileText, CheckCircle2, Clock, TrendingUp, ArrowRight, BarChart3 } from "lucide-react"
import { KPICard } from "@/components/analytics/KPICard"
import { ComplianceRoadmap } from "@/components/dashboard/ComplianceRoadmap"
import EmptyState from "@/components/dashboard/EmptyState"
import ExportButton from "@/components/dashboard/ExportButton"
import AchievementBadges from "@/components/dashboard/AchievementBadges"
import type { UserAssessmentProgress, ComplianceScore, ImprovementTrend } from "@/lib/analytics-helpers"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { lazy, Suspense } from "react"

// Lazy load heavy components
const LineChart = lazy(() => import("@/components/analytics/LineChart").then(mod => ({ default: mod.LineChart })))
const DataTable = lazy(() => import("@/components/analytics/DataTable").then(mod => ({ default: mod.DataTable })))

interface UserDashboardClientProps {
    assessmentProgress: UserAssessmentProgress[]
    complianceScore: ComplianceScore
    improvementTrends: ImprovementTrend[]
    totalAssessments: number
    inProgressCount: number
    purchaseCount: number
    certificationStatus: string | null
}

export default function UserDashboardClient({
    assessmentProgress,
    complianceScore,
    improvementTrends,
    totalAssessments,
    inProgressCount,
    purchaseCount,
    certificationStatus
}: UserDashboardClientProps) {
    const router = useRouter()

    return (
        <div className="w-full max-w-full overflow-hidden">
            {/* Compliance Journey - Full Width with Constraint */}
            <div className="mb-4 sm:mb-6">
                <ComplianceRoadmap
                    assessmentProgress={complianceScore.currentScore}
                    certificationStatus={certificationStatus}
                />
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
                <KPICard
                    title="Total Assessments"
                    value={totalAssessments}
                    icon={FileText}
                    subtitle={`${assessmentProgress.filter(a => a.status === 'COMPLETED').length} completed`}
                />
                <KPICard
                    title="In Progress"
                    value={inProgressCount}
                    icon={Clock}
                    subtitle="Active assessments"
                />
                <KPICard
                    title="Compliance Score"
                    value={`${complianceScore.currentScore.toFixed(1)}%`}
                    icon={TrendingUp}
                    trend={{
                        value: complianceScore.percentageChange,
                        direction: complianceScore.trend
                    }}
                    subtitle={complianceScore.previousScore ? "vs previous" : "Current level"}
                />
                <KPICard
                    title="Purchases"
                    value={purchaseCount}
                    icon={CheckCircle2}
                    subtitle="Products purchased"
                />
            </div>

            {/* Achievement Badges */}
            <AchievementBadges
                totalAssessments={totalAssessments}
                complianceScore={complianceScore.currentScore}
                purchaseCount={purchaseCount}
            />

            {/* Charts and Quick Actions Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-6">
                {/* Compliance Trend Chart - Takes 2 columns on large screens */}
                <div className="lg:col-span-2">
                    {improvementTrends.length > 0 ? (
                        <Suspense fallback={
                            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 h-64 animate-pulse">
                                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-4"></div>
                                <div className="h-full bg-gray-200 dark:bg-gray-700 rounded"></div>
                            </div>
                        }>
                            <LineChart
                                data={improvementTrends}
                                xKey="date"
                                yKey="score"
                                title="Compliance Score Trend"
                                color="#10b981"
                            />
                        </Suspense>
                    ) : (
                        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 h-full">
                            <EmptyState
                                icon={BarChart3}
                                title="No Trend Data Yet"
                                description="Complete more assessments to see your compliance score trend over time."
                                action={{
                                    label: "Start Assessment",
                                    onClick: () => router.push('/assessments/new')
                                }}
                            />
                        </div>
                    )}
                </div>

                {/* Quick Actions - Takes 1 column */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700 h-fit">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4">Quick Actions</h3>
                    <div className="space-y-2 sm:space-y-3">
                        <Link href="/assessments/new" className="block">
                            <Button className="w-full justify-between group">
                                Start New Assessment
                                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                        <Link href="/assessments" className="block">
                            <Button variant="outline" className="w-full justify-between group">
                                View All Assessments
                                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                        <Link href="/products" className="block">
                            <Button variant="outline" className="w-full justify-between group">
                                Browse Resources
                                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Assessment History Table */}
            {assessmentProgress.length > 0 ? (
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Assessment History</h3>
                        <ExportButton
                            data={assessmentProgress.map(a => ({
                                Assessment: a.title,
                                Status: a.status,
                                Score: a.score !== null ? `${a.score.toFixed(1)}%` : '-',
                                Completed: a.completedAt ? new Date(a.completedAt).toLocaleDateString() : '-'
                            }))}
                            filename="assessment-history"
                        />
                    </div>
                    <Suspense fallback={
                        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 animate-pulse">
                            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-40 mb-4"></div>
                            <div className="space-y-3">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                ))}
                            </div>
                        </div>
                    }>
                        <DataTable
                            data={assessmentProgress}
                            columns={[
                                {
                                    key: 'title',
                                    label: 'Assessment',
                                    render: (value) => <span className="font-medium">{value}</span>
                                },
                                {
                                    key: 'status',
                                    label: 'Status',
                                    render: (value) => (
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${value === 'COMPLETED' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                                            value === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                                                'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                                            }`}>
                                            {value.replace('_', ' ')}
                                        </span>
                                    )
                                },
                                {
                                    key: 'score',
                                    label: 'Score',
                                    render: (value) => value !== null ? `${value.toFixed(1)}%` : '-'
                                },
                                {
                                    key: 'completedAt',
                                    label: 'Completed',
                                    render: (value) => value ? new Date(value).toLocaleDateString() : '-'
                                },
                            ]}
                        />
                    </Suspense>
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <EmptyState
                        icon={FileText}
                        title="No Assessments Yet"
                        description="Start your first ISO compliance assessment to track your progress and improve your score."
                        action={{
                            label: "Start Your First Assessment",
                            onClick: () => router.push('/assessments/new')
                        }}
                    />
                </div>
            )}
        </div>
    )
}
