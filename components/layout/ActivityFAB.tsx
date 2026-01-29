"use client"

import { Building2 } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import RightSidebarContent from "./RightSidebarContent"

interface ActivityFABProps {
    businesses: any[]
}

export default function ActivityFAB({ businesses }: ActivityFABProps) {
    const [isOpen, setIsOpen] = useState(false)
    const recentCount = (businesses || []).length

    return (
        <>
            {/* Floating Action Button */}
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-50 lg:hidden w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 flex items-center justify-center group"
                aria-label={`View recent activity (${recentCount} items)`}
            >
                <Building2 className="w-6 h-6 text-white" />

                {/* Badge */}
                {recentCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md animate-pulse">
                        {recentCount > 9 ? '9+' : recentCount}
                    </span>
                )}

                {/* Ripple effect on hover */}
                <span className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></span>
            </button>

            {/* Sheet */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetContent
                    side="bottom"
                    className="h-[85vh] rounded-t-3xl border-t-2 border-gray-200 dark:border-gray-700 p-0"
                >
                    <SheetHeader className="px-6 pt-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                                <Building2 className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <SheetTitle className="text-xl">Recent Activity</SheetTitle>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {recentCount} recent certification{recentCount !== 1 ? 's' : ''}
                                </p>
                            </div>
                        </div>
                    </SheetHeader>

                    <div className="overflow-y-auto h-[calc(85vh-88px)] px-6 py-4">
                        <RightSidebarContent businesses={businesses} />
                    </div>
                </SheetContent>
            </Sheet>
        </>
    )
}
