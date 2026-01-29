/**
 * PDF Report Component for ISO Assessments
 * Uses @react-pdf/renderer to generate downloadable PDF reports
 */

import React from "react"
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  PDFDownloadLink,
  Font,
} from "@react-pdf/renderer"
import type {
  Assessment,
  Clause,
  Question,
  Answer,
} from "@/lib/db-helpers-assessments"
import type {
  AssessmentScoreResult,
  ClauseScore,
  Recommendation,
} from "@/lib/scoring"

// Define styles for PDF
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
  },
  header: {
    marginBottom: 20,
    borderBottom: "2 solid #2563eb",
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e40af",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 10,
  },
  disclaimer: {
    backgroundColor: "#fef3c7",
    border: "1 solid #f59e0b",
    padding: 10,
    marginBottom: 20,
    borderRadius: 4,
  },
  disclaimerText: {
    fontSize: 9,
    color: "#92400e",
    lineHeight: 1.4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 10,
    borderBottom: "1 solid #e5e7eb",
    paddingBottom: 5,
  },
  scoreCard: {
    backgroundColor: "#eff6ff",
    padding: 15,
    borderRadius: 4,
    marginBottom: 15,
  },
  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  scoreLabel: {
    fontSize: 11,
    color: "#4b5563",
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1e40af",
  },
  clauseItem: {
    marginBottom: 12,
    paddingBottom: 10,
    borderBottom: "1 solid #e5e7eb",
  },
  clauseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  clauseTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1f2937",
  },
  clauseScore: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#2563eb",
  },
  progressBar: {
    height: 6,
    backgroundColor: "#e5e7eb",
    borderRadius: 3,
    marginTop: 5,
  },
  progressFill: {
    height: 6,
    backgroundColor: "#2563eb",
    borderRadius: 3,
  },
  recommendationItem: {
    marginBottom: 10,
    padding: 10,
    backgroundColor: "#fef2f2",
    borderRadius: 4,
    borderLeft: "3 solid #ef4444",
  },
  recommendationTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#991b1b",
    marginBottom: 5,
  },
  recommendationText: {
    fontSize: 10,
    color: "#7f1d1d",
    lineHeight: 1.4,
  },
  strengthItem: {
    marginBottom: 8,
    padding: 8,
    backgroundColor: "#f0fdf4",
    borderRadius: 4,
    borderLeft: "3 solid #22c55e",
  },
  strengthText: {
    fontSize: 10,
    color: "#166534",
    lineHeight: 1.4,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 8,
    color: "#9ca3af",
    borderTop: "1 solid #e5e7eb",
    paddingTop: 10,
  },
})

interface AssessmentPDFReportProps {
  assessment: Assessment
  scoreResult: AssessmentScoreResult
  strengths: ClauseScore[]
  gaps: ClauseScore[]
  recommendations: Recommendation[]
  isoStandardName: string
  userName?: string | null
}

const AssessmentPDFReport: React.FC<AssessmentPDFReportProps> = ({
  assessment,
  scoreResult,
  strengths,
  gaps,
  recommendations,
  isoStandardName,
  userName,
}) => {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>ISO Compliance Assessment Report</Text>
          <Text style={styles.subtitle}>
            {isoStandardName} - {assessment.title || `Assessment ${assessment.id.slice(0, 8)}`}
          </Text>
          {userName && (
            <Text style={styles.subtitle}>Prepared for: {userName}</Text>
          )}
          <Text style={styles.subtitle}>
            Date: {new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString()}
          </Text>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            ⚠️ IMPORTANT LEGAL DISCLAIMER: This report provides self-assessment and readiness
            analysis only. It does NOT provide ISO certification, which requires an independent
            audit by an accredited certification body. The scores and recommendations in this
            report are based on self-reported information and should not be considered as
            official certification or compliance verification.
          </Text>
        </View>

        {/* Score Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overall Assessment Score</Text>
          <View style={styles.scoreCard}>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Compliance Score:</Text>
              <Text style={styles.scoreValue}>{scoreResult.overallScore.toFixed(1)}%</Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Maturity Level:</Text>
              <Text style={styles.scoreValue}>{scoreResult.maturityLevel}</Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Questions Answered:</Text>
              <Text style={styles.scoreValue}>
                {scoreResult.answeredQuestions} / {scoreResult.totalQuestions}
              </Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Completion:</Text>
              <Text style={styles.scoreValue}>{scoreResult.completionPercentage}%</Text>
            </View>
          </View>
        </View>

        {/* Clause Scores */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detailed Clause Scores</Text>
          {scoreResult.clauseScores.map((clauseScore) => (
            <View key={clauseScore.clauseId} style={styles.clauseItem}>
              <View style={styles.clauseHeader}>
                <Text style={styles.clauseTitle}>
                  Clause {clauseScore.clauseNumber}: {clauseScore.clauseTitle}
                </Text>
                <Text style={styles.clauseScore}>{clauseScore.score.toFixed(1)}%</Text>
              </View>
              <Text style={{ fontSize: 9, color: "#6b7280", marginBottom: 5 }}>
                {clauseScore.answeredCount} / {clauseScore.questionCount} questions answered
              </Text>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(clauseScore.score, 100)}%`,
                      backgroundColor:
                        clauseScore.score >= 75
                          ? "#22c55e"
                          : clauseScore.score >= 50
                          ? "#eab308"
                          : "#ef4444",
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {/* Strengths */}
        {strengths.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: "#166534" }]}>Strengths</Text>
            {strengths.map((strength) => (
              <View key={strength.clauseId} style={styles.strengthItem}>
                <Text style={styles.strengthText}>
                  <Text style={{ fontWeight: "bold" }}>
                    Clause {strength.clauseNumber}: {strength.clauseTitle}
                  </Text>
                  {" - "}
                  Score: {strength.score.toFixed(1)}% - Excellent compliance in this area.
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: "#991b1b" }]}>
              Priority Recommendations
            </Text>
            {recommendations.map((rec, index) => (
              <View key={index} style={styles.recommendationItem}>
                <Text style={styles.recommendationTitle}>
                  [{rec.priority} Priority] Clause {rec.clauseNumber}: {rec.clauseTitle} (Current
                  Score: {rec.currentScore.toFixed(1)}%)
                </Text>
                <Text style={styles.recommendationText}>{rec.recommendation}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer} fixed>
          This report was generated on {new Date().toLocaleString()} by ISO Compliance Hub.
          For questions or support, please contact your system administrator.
        </Text>
      </Page>
    </Document>
  )
}

export default AssessmentPDFReport

