"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { PageLoader } from "@/components/ui/loader"

export default function AuthLoader() {
  const router = useRouter()

  useEffect(() => {
    // Redirect after a brief moment to show the loader
    const timer = setTimeout(() => {
      router.push("/dashboard")
    }, 500)

    return () => clearTimeout(timer)
  }, [router])

  return <PageLoader />
}








