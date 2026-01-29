"use client"

import { Users, FileText, Package, UserPlus } from "lucide-react"
import { KPICard } from "@/components/analytics/KPICard"
import { LineChart } from "@/components/analytics/LineChart"
import { BarChart } from "@/components/analytics/BarChart"
import { PieChart } from "@/components/analytics/PieChart"
import { DataTable } from "@/components/analytics/DataTable"
import type { SystemStats, UserGrowthData, AssessmentOverview, LeadMetrics } from "@/lib/analytics-helpers"

interface AdminAnalyticsClientProps {
    systemStats: SystemStats
    userGrowth: UserGrowthData[]
    assessmentOverview: AssessmentOverview
    leadMetrics: LeadMetrics
}

export default function AdminAnalyticsClient({
    systemStats,
    userGrowth,
    assessmentOverview,
    leadMetrics
}: AdminAnalyticsClientProps) {
    // Prepare data for charts
    const assessmentStatusData = [
        { name: 'Completed', value: assessmentOverview.completed },
        { name: 'In Progress', value: assessmentOverview.inProgress },
        { name: 'Not Started', value: assessmentOverview.notStarted },
    ]

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics & Reports</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">System-wide metrics and insights</p>
                </div>

                {/* KPI Cards */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <KPICard
                        title="Total Users"
                        value={systemStats.totalUsers}
                        icon={Users}
                        subtitle="Registered accounts"
                    />
                    <KPICard
                        title="Assessments"
                        value={systemStats.totalAssessments}
                        icon={FileText}
                        subtitle={`${systemStats.completedAssessments} completed`}
                    />
                    <KPICard
                        title="Active Products"
                        value={systemStats.totalProducts}
                        icon={Package}
                        subtitle="In marketplace"
                    />
                    <KPICard
                        title="Total Leads"
                        value={leadMetrics.total}
                        icon={UserPlus}
                        subtitle={`${leadMetrics.conversionRate.toFixed(1)}% conversion`}
                    />
                </div>

                {/* Charts Row 1 */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    <LineChart
                        data={userGrowth}
                        xKey="month"
                        yKey="users"
                        title="User Growth Trend"
                        color="#3b82f6"
                    />
                    <PieChart
                        data={assessmentStatusData}
                        dataKey="value"
                        nameKey="name"
                        title="Assessment Status Distribution"
                    />
                </div>

                {/* Charts Row 2 */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    <BarChart
                        data={leadMetrics.byStatus}
                        xKey="status"
                        yKey="count"
                        title="Leads by Status"
                        color="#10b981"
                    />
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Assessment Metrics</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between mb-1">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</span>
                                    <span className="text-sm font-medium">
                                        {systemStats.totalAssessments > 0
                                            ? ((systemStats.completedAssessments / systemStats.totalAssessments) * 100).toFixed(1)
                                            : 0}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div
                                        className="bg-blue-600 h-2 rounded-full"
                                        style={{
                                            width: `${systemStats.totalAssessments > 0
                                                ? (systemStats.completedAssessments / systemStats.totalAssessments) * 100
                                                : 0}%`
                                        }}
                                    />
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between mb-1">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Average Score</span>
                                    <span className="text-sm font-medium">{assessmentOverview.averageScore.toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div
                                        className="bg-green-600 h-2 rounded-full"
                                        style={{ width: `${assessmentOverview.averageScore}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Data Tables */}
                <div className="grid gap-6">
                    <DataTable
                        title="Lead Status Summary"
                        data={leadMetrics.byStatus}
                        columns={[
                            { key: 'status', label: 'Status' },
                            { key: 'count', label: 'Count', render: (value) => <span className="font-semibold">{value}</span> },
                            {
                                key: 'percentage',
                                label: 'Percentage',
                                render: (_, row) => {
                                    const percentage = leadMetrics.total > 0 ? (row.count / leadMetrics.total) * 100 : 0
                                    return <span>{percentage.toFixed(1)}%</span>
                                }
                            },
                        ]}
                    />
                </div>
            </div>
        </div>
    )
}
