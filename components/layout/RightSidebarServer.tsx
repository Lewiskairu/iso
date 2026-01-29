import { Suspense } from "react"
import { getCompletedAssessmentsWithUsers } from "@/lib/db-helpers-assessments"
import RightSidebar from "./RightSidebar"
import ActivityFAB from "./ActivityFAB"

async function RightSidebarContent() {
  const businesses = await getCompletedAssessmentsWithUsers(10)

  return (
    <>
      {/* Desktop Sidebar */}
      <RightSidebar businesses={businesses} />

      {/* Mobile FAB */}
      <ActivityFAB businesses={businesses} />
    </>
  )
}

export default function RightSidebarServer() {
  return (
    <Suspense fallback={<div className="hidden lg:block w-80 border-l" />}>
      <RightSidebarContent />
    </Suspense>
  )
}
