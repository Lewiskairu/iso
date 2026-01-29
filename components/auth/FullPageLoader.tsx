"use client"

import { PageLoader } from "@/components/ui/loader"

export default function FullPageLoader() {
  return (
    <div className="fixed inset-0 z-[9999] bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
      <PageLoader />
    </div>
  )
}
