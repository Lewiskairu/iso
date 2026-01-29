import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query, queryAll } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

// GET /api/admin/assessments - List all completed assessments with user info
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const assessments = await queryAll(`
    SELECT a.id, a.title, a."complianceScore", a."maturityLevel", a.status, a."completedAt", u.name as userName, u.email as userEmail
    FROM assessments a
    JOIN users u ON a."userId" = u.id
    WHERE a.status = 'COMPLETED'
    ORDER BY a."completedAt" DESC
  `);
  return NextResponse.json({ assessments });
}

// DELETE /api/admin/assessments/:id - Delete individual assessment
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await request.json();
  await query('DELETE FROM answers WHERE "assessmentId" = $1', [id]);
  await query('DELETE FROM assessments WHERE id = $1', [id]);
  return NextResponse.json({ success: true });
}
