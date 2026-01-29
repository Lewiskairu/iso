"use client"

import { Award, TrendingUp, Target, Zap } from "lucide-react"
import { Card } from "@/components/ui/card"

interface Achievement {
    id: string
    title: string
    description: string
    icon: typeof Award
    unlocked: boolean
    unlockedAt?: Date
}

interface AchievementBadgesProps {
    totalAssessments: number
    complianceScore: number
    purchaseCount: number
}

export default function AchievementBadges({
    totalAssessments,
    complianceScore,
    purchaseCount
}: AchievementBadgesProps) {
    const achievements: Achievement[] = [
        {
            id: "first-assessment",
            title: "Getting Started",
            description: "Complete your first assessment",
            icon: Target,
            unlocked: totalAssessments >= 1
        },
        {
            id: "five-assessments",
            title: "Dedicated",
            description: "Complete 5 assessments",
            icon: TrendingUp,
            unlocked: totalAssessments >= 5
        },
        {
            id: "perfect-score",
            title: "Perfectionist",
            description: "Achieve 100% compliance",
            icon: Award,
            unlocked: complianceScore >= 100
        },
        {
            id: "first-purchase",
            title: "Investor",
            description: "Purchase your first product",
            icon: Zap,
            unlocked: purchaseCount >= 1
        }
    ]

    const unlockedCount = achievements.filter(a => a.unlocked).length

    if (unlockedCount === 0) return null

    return (
        <Card className="p-4 sm:p-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                    Achievements
                </h3>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                    {unlockedCount} / {achievements.length}
                </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {achievements.map((achievement) => {
                    const Icon = achievement.icon
                    return (
                        <div
                            key={achievement.id}
                            className={`flex flex-col items-center p-3 rounded-lg transition-all ${achievement.unlocked
                                    ? "bg-white dark:bg-gray-800 shadow-sm"
                                    : "bg-gray-100 dark:bg-gray-800/50 opacity-50"
                                }`}
                            title={achievement.description}
                        >
                            <div
                                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mb-2 ${achievement.unlocked
                                        ? "bg-gradient-to-br from-blue-500 to-purple-500 text-white"
                                        : "bg-gray-300 dark:bg-gray-700 text-gray-500"
                                    }`}
                            >
                                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                            </div>
                            <p className="text-xs font-medium text-center text-gray-900 dark:text-white truncate w-full">
                                {achievement.title}
                            </p>
                        </div>
                    )
                })}
            </div>
        </Card>
    )
}
