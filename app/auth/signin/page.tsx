import { getSiteSettingsForDisplay } from "@/lib/db-helpers-settings"
import SignInPageClient from "./page-client"
import { Suspense } from "react"

function SignInPageFallback() {
  return <SignInPageClient companyLogo={null} companyName="ISO Compliance Hub" />
}

async function SignInPageContent() {
  const settings = await getSiteSettingsForDisplay()
  return (
    <SignInPageClient
      companyLogo={settings.companyLogo}
      companyName={settings.companyName}
    />
  )
}

export default function SignInPageWrapper() {
  return (
    <Suspense fallback={<SignInPageFallback />}>
      <SignInPageContent />
    </Suspense>
  )
}
