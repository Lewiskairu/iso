import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { requireRole } from "@/lib/auth-helpers"
import { queryOne, queryAll } from "@/lib/db"

interface Lead {
  id: string
  companyName: string
  contactName: string
  contactEmail: string
  status: string
  createdAt: Date
}

export default async function PartnerDashboardPage() {
  const user = await requireRole(["PARTNER", "ADMIN"])

  // Get leads assigned to this partner
  const assignedLeads = await queryAll<Lead>(
    `SELECT id, "companyName", "contactName", "contactEmail", status, "createdAt" 
     FROM leads 
     WHERE "assignedPartnerId" = $1 
     ORDER BY "createdAt" DESC 
     LIMIT 10`,
    [user.id]
  )

  const newLeadsCount = await queryOne<{ count: number }>(
    `SELECT COUNT(*) as count FROM leads WHERE "assignedPartnerId" = $1 AND status = 'NEW'`,
    [user.id]
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Partner Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your certification leads</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>New Leads</CardTitle>
              <CardDescription>Unprocessed leads</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{newLeadsCount?.count || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Leads</CardTitle>
              <CardDescription>All assigned leads</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{assignedLeads.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <Link href="/partner/leads">
                <Button className="w-full">View All Leads</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Leads</CardTitle>
            <CardDescription>Your most recent certification leads</CardDescription>
          </CardHeader>
          <CardContent>
            {assignedLeads.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No leads assigned yet.</p>
            ) : (
              <div className="space-y-4">
                {assignedLeads.map((lead) => (
                  <div key={lead.id} className="flex justify-between items-center border-b pb-4">
                    <div>
                      <h3 className="font-semibold">{lead.companyName}</h3>
                      <p className="text-sm text-gray-600">{lead.contactName} • {lead.contactEmail}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          lead.status === "NEW"
                            ? "bg-blue-100 text-blue-800"
                            : lead.status === "CONTACTED"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {lead.status}
                      </span>
                      <Link href={`/partner/leads/${lead.id}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


