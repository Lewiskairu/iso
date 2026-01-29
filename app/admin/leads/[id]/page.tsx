import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { requireRole } from "@/lib/auth-helpers"
import { queryOne } from "@/lib/db"
import { getMessagesByLeadId } from "@/lib/db-helpers-messages"
import { getIsoStandardById } from "@/lib/db-helpers-assessments"
import LeadMessaging from "@/components/admin/LeadMessaging"
import { MessageSquare, Building2, Mail, Phone, Calendar } from "lucide-react"

interface Lead {
  id: string
  userId: string | null
  isoStandardId: string
  companyName: string
  contactName: string
  contactEmail: string
  contactPhone: string | null
  companySize: string | null
  currentStatus: string | null
  requirements: string | null
  status: string
  assignedPartnerId: string | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
  lastMessageAt: Date | null
  unreadMessagesCount: number
}

export default async function LeadDetailPage({
  params,
}: {
  params: { id: string }
}) {
  await requireRole("ADMIN")

  const lead = await queryOne<Lead>(
    `SELECT * FROM leads WHERE id = $1`,
    [params.id]
  )

  if (!lead) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <p className="text-gray-500">Lead not found.</p>
        </div>
      </div>
    )
  }

  const [messages, isoStandard] = await Promise.all([
    getMessagesByLeadId(lead.id),
    getIsoStandardById(lead.isoStandardId),
  ])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/admin/leads" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 mb-2 inline-block">
            ← Back to Leads
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Lead Details</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Lead Information */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Company Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Company Name</p>
                  <p className="text-gray-900 dark:text-white">{lead.companyName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Contact Name</p>
                  <p className="text-gray-900 dark:text-white">{lead.contactName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    Email
                  </p>
                  <a href={`mailto:${lead.contactEmail}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                    {lead.contactEmail}
                  </a>
                </div>
                {lead.contactPhone && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      Phone
                    </p>
                    <a href={`tel:${lead.contactPhone}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                      {lead.contactPhone}
                    </a>
                  </div>
                )}
                {lead.companySize && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Company Size</p>
                    <p className="text-gray-900 dark:text-white">{lead.companySize}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">ISO Standard</p>
                  <p className="text-gray-900 dark:text-white">{isoStandard?.name || "Unknown"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</p>
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      lead.status === "NEW"
                        ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                        : lead.status === "CONTACTED"
                        ? "bg-primary/10 text-primary border-primary/20 dark:bg-primary/20 dark:text-primary dark:border-primary/30"
                        : lead.status === "CONVERTED"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {lead.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Created
                  </p>
                  <p className="text-gray-900 dark:text-white">
                    {new Date(lead.createdAt).toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>

            {lead.currentStatus && (
              <Card className="dark:bg-gray-800">
                <CardHeader>
                  <CardTitle>Current Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                    {lead.currentStatus}
                  </p>
                </CardContent>
              </Card>
            )}

            {lead.requirements && (
              <Card className="dark:bg-gray-800">
                <CardHeader>
                  <CardTitle>Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                    {lead.requirements}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Messaging Section */}
          <div className="lg:col-span-2">
            <Card className="dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Messages
                  {lead.unreadMessagesCount > 0 && (
                    <span className="ml-2 px-2 py-1 bg-red-500 text-white text-xs rounded-full">
                      {lead.unreadMessagesCount}
                    </span>
                  )}
                </CardTitle>
                <CardDescription>Communicate with the lead about their certification request</CardDescription>
              </CardHeader>
              <CardContent>
                <LeadMessaging leadId={lead.id} initialMessages={messages} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}


