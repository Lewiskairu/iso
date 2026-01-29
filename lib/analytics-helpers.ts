import { query, queryAll } from "./db"

// ============================================
// ADMIN ANALYTICS FUNCTIONS
// ============================================

export interface SystemStats {
    totalUsers: number
    totalAssessments: number
    completedAssessments: number
    totalLeads: number
    totalProducts: number
    totalRevenue: number
}

export async function getSystemStats(): Promise<SystemStats> {
    try {
        const [users, assessments, completedAssessments, leads, products] = await Promise.all([
            queryAll<{ count: string }>(`SELECT COUNT(*) as count FROM users`),
            queryAll<{ count: string }>(`SELECT COUNT(*) as count FROM assessments`),
            queryAll<{ count: string }>(`SELECT COUNT(*) as count FROM assessments WHERE status = 'COMPLETED'`),
            queryAll<{ count: string }>(`SELECT COUNT(*) as count FROM leads`),
            queryAll<{ count: string }>(`SELECT COUNT(*) as count FROM products WHERE active = true`),
        ])

        return {
            totalUsers: parseInt(users[0]?.count || '0'),
            totalAssessments: parseInt(assessments[0]?.count || '0'),
            completedAssessments: parseInt(completedAssessments[0]?.count || '0'),
            totalLeads: parseInt(leads[0]?.count || '0'),
            totalProducts: parseInt(products[0]?.count || '0'),
            totalRevenue: 0, // TODO: Implement when orders/payments are tracked
        }
    } catch (error) {
        console.error('Error fetching system stats:', error)
        throw error
    }
}

export interface UserGrowthData {
    month: string
    users: number
}

export async function getUserGrowthData(months: number = 6): Promise<UserGrowthData[]> {
    try {
        const result = await queryAll<{ month: string; users: string }>(`
      SELECT 
        TO_CHAR(DATE_TRUNC('month', "createdAt"), 'Mon YYYY') as month,
        COUNT(*) as users
      FROM users
      WHERE "createdAt" >= NOW() - INTERVAL '${months} months'
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY DATE_TRUNC('month', "createdAt")
    `)

        return result.map(row => ({
            month: row.month,
            users: parseInt(row.users)
        }))
    } catch (error) {
        console.error('Error fetching user growth data:', error)
        return []
    }
}

export interface AssessmentOverview {
    total: number
    completed: number
    inProgress: number
    notStarted: number
    averageScore: number
}

export async function getAssessmentOverview(): Promise<AssessmentOverview> {
    try {
        const [stats, avgScore] = await Promise.all([
            queryAll<{ status: string; count: string }>(`
        SELECT status, COUNT(*) as count
        FROM assessments
        GROUP BY status
      `),
            queryAll<{ avg: string }>(`
        SELECT AVG("complianceScore") as avg
        FROM assessments
        WHERE status = 'COMPLETED' AND "complianceScore" IS NOT NULL
      `)
        ])

        const statusMap = stats.reduce((acc, row) => {
            acc[row.status] = parseInt(row.count)
            return acc
        }, {} as Record<string, number>)

        return {
            total: stats.reduce((sum, row) => sum + parseInt(row.count), 0),
            completed: statusMap['COMPLETED'] || 0,
            inProgress: statusMap['IN_PROGRESS'] || 0,
            notStarted: statusMap['NOT_STARTED'] || 0,
            averageScore: parseFloat(avgScore[0]?.avg || '0')
        }
    } catch (error) {
        console.error('Error fetching assessment overview:', error)
        throw error
    }
}

export interface LeadMetrics {
    total: number
    byStatus: { status: string; count: number }[]
    conversionRate: number
}

export async function getLeadMetrics(): Promise<LeadMetrics> {
    try {
        const [statusData, total] = await Promise.all([
            queryAll<{ status: string; count: string }>(`
        SELECT status, COUNT(*) as count
        FROM leads
        GROUP BY status
      `),
            queryAll<{ count: string }>(`SELECT COUNT(*) as count FROM leads`)
        ])

        const byStatus = statusData.map(row => ({
            status: row.status,
            count: parseInt(row.count)
        }))

        // Calculate conversion rate (assuming 'Converted' or 'Won' status means converted)
        const converted = byStatus.find(s => s.status === 'Converted' || s.status === 'Won')?.count || 0
        const totalCount = parseInt(total[0]?.count || '0')

        return {
            total: totalCount,
            byStatus,
            conversionRate: totalCount > 0 ? (converted / totalCount) * 100 : 0
        }
    } catch (error) {
        console.error('Error fetching lead metrics:', error)
        throw error
    }
}

// ============================================
// USER ANALYTICS FUNCTIONS
// ============================================

export interface UserAssessmentProgress {
    assessmentId: string
    title: string
    status: string
    score: number | null
    completedAt: Date | null
    createdAt: Date
}

export async function getUserAssessmentProgress(userId: string): Promise<UserAssessmentProgress[]> {
    try {
        const result = await queryAll<any>(`
      SELECT 
        a.id as "assessmentId",
        a.title,
        a.status,
        a."complianceScore" as score,
        a."completedAt",
        a."createdAt"
      FROM assessments a
      WHERE a."userId" = $1
      ORDER BY a."createdAt" DESC
    `, [userId])

        return result.map(row => ({
            assessmentId: row.assessmentId,
            title: row.title,
            status: row.status,
            score: row.score ? parseFloat(row.score) : null,
            completedAt: row.completedAt ? new Date(row.completedAt) : null,
            createdAt: new Date(row.createdAt)
        }))
    } catch (error) {
        console.error('Error fetching user assessment progress:', error)
        return []
    }
}

export interface ComplianceScore {
    currentScore: number
    previousScore: number | null
    trend: 'up' | 'down' | 'stable'
    percentageChange: number
}

export async function getComplianceScore(userId: string): Promise<ComplianceScore> {
    try {
        const assessments = await queryAll<{ score: string; completedAt: string }>(`
      SELECT "complianceScore" as score, "completedAt"
      FROM assessments
      WHERE "userId" = $1 AND status = 'COMPLETED' AND "complianceScore" IS NOT NULL
      ORDER BY "completedAt" DESC
      LIMIT 2
    `, [userId])

        if (assessments.length === 0) {
            return {
                currentScore: 0,
                previousScore: null,
                trend: 'stable',
                percentageChange: 0
            }
        }

        const currentScore = parseFloat(assessments[0].score)
        const previousScore = assessments.length > 1 ? parseFloat(assessments[1].score) : null

        let trend: 'up' | 'down' | 'stable' = 'stable'
        let percentageChange = 0

        if (previousScore !== null) {
            percentageChange = ((currentScore - previousScore) / previousScore) * 100
            trend = percentageChange > 0 ? 'up' : percentageChange < 0 ? 'down' : 'stable'
        }

        return {
            currentScore,
            previousScore,
            trend,
            percentageChange
        }
    } catch (error) {
        console.error('Error fetching compliance score:', error)
        throw error
    }
}

export interface ImprovementTrend {
    date: string
    score: number
}

export async function getImprovementTrends(userId: string): Promise<ImprovementTrend[]> {
    try {
        const result = await queryAll<{ date: string; score: string }>(`
      SELECT 
        TO_CHAR("completedAt", 'Mon DD') as date,
        "complianceScore" as score
      FROM assessments
      WHERE "userId" = $1 AND status = 'COMPLETED' AND "complianceScore" IS NOT NULL
      ORDER BY "completedAt" ASC
    `, [userId])

        return result.map(row => ({
            date: row.date,
            score: parseFloat(row.score)
        }))
    } catch (error) {
        console.error('Error fetching improvement trends:', error)
        return []
    }
}
