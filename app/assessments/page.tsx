import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getAssessmentsByUser } from "@/lib/db-helpers-assessments"
import { formatDate } from "@/lib/utils"
import DisclaimerBanner from "@/components/DisclaimerBanner"

export default async function AssessmentsPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/auth/signin")
  }

  const assessments = await getAssessmentsByUser(session.user.id)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Assessments</h1>
            <p className="text-gray-600 mt-2">View and manage your ISO compliance assessments</p>
          </div>
          <Link href="/assessments/new">
            <Button>New Assessment</Button>
          </Link>
        </div>

        <DisclaimerBanner />

        {assessments.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500 mb-4">You haven&apos;t created any assessments yet.</p>
              <Link href="/assessments/new">
                <Button>Start Your First Assessment</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {assessments.map((assessment) => (
              <Card key={assessment.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>
                        {assessment.title || `Assessment #${assessment.id.slice(0, 8)}`}
                      </CardTitle>
                      <CardDescription>
                        Created {formatDate(assessment.createdAt)}
                        {assessment.completedAt && ` • Completed ${formatDate(assessment.completedAt)}`}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          assessment.status === "COMPLETED"
                            ? "bg-green-100 text-green-800"
                            : assessment.status === "IN_PROGRESS"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {assessment.status}
                      </span>
                      {assessment.complianceScore !== null && (
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                          {assessment.complianceScore.toFixed(1)}%
                        </span>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div>
                      {assessment.maturityLevel && (
                        <p className="text-sm text-gray-600">
                          Maturity Level: <span className="font-medium">{assessment.maturityLevel}</span>
                        </p>
                      )}
                    </div>
                    <Link href={`/assessments/${assessment.id}`}>
                      <Button variant="outline">
                        {assessment.status === "COMPLETED" ? "View Results" : "Continue Assessment"}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


