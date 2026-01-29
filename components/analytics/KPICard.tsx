"use client"

import { LucideIcon } from "lucide-react"

interface KPICardProps {
    title: string
    value: string | number
    icon: LucideIcon
    trend?: {
        value: number
        direction: 'up' | 'down' | 'stable'
    }
    subtitle?: string
    className?: string
}

export function KPICard({ title, value, icon: Icon, trend, subtitle, className = "" }: KPICardProps) {
    return (
        <div className={`bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700 ${className}`}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="flex items-center gap-2 sm:gap-3">
                    <div className="p-2 sm:p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">{title}</h3>
                </div>
                {trend && (
                    <div className={`flex items-center gap-1 text-xs sm:text-sm font-medium ${trend.direction === 'up' ? 'text-green-600' :
                        trend.direction === 'down' ? 'text-red-600' :
                            'text-gray-600'
                        }`}>
                        {trend.direction === 'up' && '↑'}
                        {trend.direction === 'down' && '↓'}
                        {trend.direction === 'stable' && '→'}
                        <span>{Math.abs(trend.value).toFixed(1)}%</span>
                    </div>
                )}
            </div>
            <div className="mt-2">
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
                {subtitle && (
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
                )}
            </div>
        </div>
    )
}
