"use client"

import { useRightSidebar } from "./RightSidebarContext"
import RightSidebarContent from "./RightSidebarContent"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Building2 } from "lucide-react"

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

interface MobileRightSidebarProps {
    businesses: SelfEvaluatedBusiness[]
}

export default function MobileRightSidebar({ businesses }: MobileRightSidebarProps) {
    const { isMobileOpen, setIsMobileOpen } = useRightSidebar()

    return (
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetContent side="right" className="w-[300px] sm:w-[400px] p-0 flex flex-col">
                <SheetHeader className="p-4 border-b">
                    <SheetTitle className="flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-blue-600" />
                        Recently Certified
                    </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-hidden flex flex-col">
                    <RightSidebarContent businesses={businesses} />
                </div>
            </SheetContent>
        </Sheet>
    )
}
