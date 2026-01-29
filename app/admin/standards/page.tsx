import { requireRole } from "@/lib/auth-helpers"
import { getAllIsoStandards } from "@/lib/db-helpers-assessments"
import dynamic from "next/dynamic"

const AdminStandardsClient = dynamic(() => import("./AdminStandardsClient"), { ssr: false })

export default async function AdminStandardsPage() {
  await requireRole("ADMIN")
  const standards = await getAllIsoStandards()
  return <AdminStandardsClient standards={standards} />
}


