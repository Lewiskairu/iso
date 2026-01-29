"use client"

import { CheckCircle2, Circle, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface ComplianceRoadmapProps {
    assessmentProgress: number // 0-100
    certificationStatus: string | null // NEW, PENDING, APPROVED, etc.
}

export function ComplianceRoadmap({ assessmentProgress, certificationStatus }: ComplianceRoadmapProps) {
    const steps = [
        {
            id: 1,
            name: "Assessment",
            description: "Identify gaps",
            status: assessmentProgress >= 100 ? "complete" : assessmentProgress > 0 ? "current" : "upcoming",
        },
        {
            id: 2,
            name: "Certification",
            description: "Submit docs",
            status:
                assessmentProgress >= 100 && certificationStatus
                    ? "complete"
                    : assessmentProgress >= 100
                        ? "current"
                        : "upcoming",
        },
        {
            id: 3,
            name: "Audit",
            description: "Get certified",
            status: certificationStatus === "APPROVED" ? "complete" : certificationStatus === "PENDING" ? "current" : "upcoming",
        },
    ]

    return (
        <div className="w-full bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 sm:p-6 mb-6 sm:mb-8">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-4 sm:mb-6" id="compliance-journey-heading">
                Compliance Journey
            </h3>
            <nav aria-labelledby="compliance-journey-heading" role="navigation">
                <div className="relative w-full">
                    <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 dark:bg-gray-700 -z-10" aria-hidden="true" />
                    <ol className="flex justify-around items-start gap-2 sm:gap-4" role="list">
                        {steps.map((step, index) => (
                            <li
                                key={step.id}
                                className="flex flex-col items-center flex-1 min-w-0"
                                aria-current={step.status === "current" ? "step" : undefined}
                            >
                                <div
                                    className={cn(
                                        "w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2 mb-1 sm:mb-2 transition-colors flex-shrink-0",
                                        step.status === "complete"
                                            ? "bg-green-100 border-green-500 text-green-600 dark:bg-green-900/30 dark:border-green-600"
                                            : step.status === "current"
                                                ? "bg-blue-100 border-blue-500 text-blue-600 dark:bg-blue-900/30 dark:border-blue-600"
                                                : "bg-gray-50 border-gray-300 text-gray-400 dark:bg-gray-700 dark:border-gray-600"
                                    )}
                                    role="img"
                                    aria-label={`Step ${index + 1}: ${step.name} - ${step.status === "complete" ? "Completed" : step.status === "current" ? "In Progress" : "Not Started"}`}
                                >
                                    {step.status === "complete" ? (
                                        <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                                    ) : step.status === "current" ? (
                                        <Clock className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" aria-hidden="true" />
                                    ) : (
                                        <Circle className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                                    )}
                                </div>
                                <div className="text-center w-full">
                                    <div className={cn("text-xs sm:text-sm font-medium truncate", step.status === "upcoming" ? "text-gray-500" : "text-gray-900 dark:text-white")}>
                                        {step.name}
                                    </div>
                                    <div className="text-[10px] sm:text-xs text-gray-500 hidden sm:block truncate">{step.description}</div>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </nav>
        </div>
    )
}
