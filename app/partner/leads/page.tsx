import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { requireRole } from "@/lib/auth-helpers"
import { queryAll } from "@/lib/db"

interface Lead {
  id: string
  companyName: string
  contactName: string
  contactEmail: string
  contactPhone: string | null
  status: string
  createdAt: Date
  requirements: string | null
}

export default async function PartnerLeadsPage() {
  const user = await requireRole(["PARTNER", "ADMIN"])

  const leads = await queryAll<Lead>(
    `SELECT id, "companyName", "contactName", "contactEmail", "contactPhone", status, "createdAt", requirements 
     FROM leads 
     WHERE "assignedPartnerId" = $1 
     ORDER BY "createdAt" DESC`,
    [user.id]
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/partner" className="text-blue-600 hover:text-blue-700 mb-2 inline-block">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">My Leads</h1>
          <p className="text-gray-600 mt-2">All certification leads assigned to you</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Leads ({leads.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {leads.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No leads assigned to you.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Company</th>
                      <th className="text-left p-2">Contact</th>
                      <th className="text-left p-2">Email</th>
                      <th className="text-left p-2">Phone</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-left p-2">Created</th>
                      <th className="text-left p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr key={lead.id} className="border-b">
                        <td className="p-2 font-medium">{lead.companyName}</td>
                        <td className="p-2">{lead.contactName}</td>
                        <td className="p-2">{lead.contactEmail}</td>
                        <td className="p-2">{lead.contactPhone || "-"}</td>
                        <td className="p-2">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              lead.status === "NEW"
                                ? "bg-blue-100 text-blue-800"
                                : lead.status === "CONTACTED"
                                ? "bg-yellow-100 text-yellow-800"
                                : lead.status === "CONVERTED"
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {lead.status}
                          </span>
                        </td>
                        <td className="p-2 text-sm text-gray-500">
                          {new Date(lead.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-2">
                          <Link href={`/partner/leads/${lead.id}`}>
                            <Button variant="outline" size="sm">View Details</Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


