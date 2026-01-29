import { getSiteSettingsForDisplay } from "@/lib/db-helpers-settings"
import SignUpPageClient from "./page-client"
import { Suspense } from "react"

function SignUpPageFallback() {
  return <SignUpPageClient companyLogo={null} companyName="ISO Compliance Hub" />
}

async function SignUpPageContent() {
  const settings = await getSiteSettingsForDisplay()
  return (
    <SignUpPageClient
      companyLogo={settings.companyLogo}
      companyName={settings.companyName}
    />
  )
}

export default function SignUpPageWrapper() {
  return (
    <Suspense fallback={<SignUpPageFallback />}>
      <SignUpPageContent />
    </Suspense>
  )
}

