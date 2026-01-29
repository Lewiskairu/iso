import { getSiteSettingsForDisplay } from "@/lib/db-helpers-settings"
import HeaderClient from "./HeaderClient"
import { Suspense } from "react"

function HeaderFallback() {
  return <HeaderClient companyName="ISO Compliance Hub" companyLogo="" />
}

async function HeaderContent() {
  const settings = await getSiteSettingsForDisplay()
  return <HeaderClient companyName={settings.companyName} companyLogo={settings.companyLogo} />
}

export default function Header() {
  return (
    <Suspense fallback={<HeaderFallback />}>
      <HeaderContent />
    </Suspense>
  )
}
