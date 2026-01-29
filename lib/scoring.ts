/**
 * Comprehensive Scoring Engine for ISO Assessments
 * Handles weighted scoring for all question types
 */

import type { Question, Answer, Clause } from "./db-helpers-assessments"

export interface QuestionScore {
  questionId: string
  score: number // 0-100
  maxScore: number
}

export interface ClauseScore {
  clauseId: string
  clauseNumber: string
  clauseTitle: string
  score: number // 0-100
  weightedScore: number // score * clause weight
  weight: number
  questionCount: number
  answeredCount: number
  questionScores: QuestionScore[]
}

export interface AssessmentScoreResult {
  overallScore: number // 0-100
  maturityLevel: string
  clauseScores: ClauseScore[]
  totalQuestions: number
  answeredQuestions: number
  completionPercentage: number
}

/**
 * Calculate score for a single answer based on question type
 */
export function calculateQuestionScore(question: Question, answer: Answer | null | undefined): number {
  if (!answer || !answer.value) {
    return 0 // No answer = 0 score
  }

  switch (question.type) {
    case "YES_NO":
      // YES = 100%, NO = 0%
      return answer.value === "YES" ? 100 : 0

    case "SCALE":
      // Dynamic Scale Scoring
      let min = 1
      let max = 5

      // Parse options to get custom min/max from DB
      if (question.options) {
        try {
          const opts = typeof question.options === "string"
            ? JSON.parse(question.options)
            : question.options

          if (opts.min !== undefined) min = Number(opts.min)
          if (opts.max !== undefined) max = Number(opts.max)
        } catch (e) {
          console.warn("Failed to parse scale options for scoring", e)
        }
      }

      const val = parseInt(answer.value)
      if (isNaN(val)) return 0

      // Prevent division by zero if min == max
      if (max === min) return 100

      // Calculate percentage: (value - min) / (max - min)
      // Example 0-3 scale:
      // value 0 -> (0-0)/3 = 0%
      // value 1 -> (1-0)/3 = 33%
      // value 2 -> (2-0)/3 = 66%
      // value 3 -> (3-0)/3 = 100%

      // Ensure strict bounds
      const clampedVal = Math.max(min, Math.min(val, max))
      return ((clampedVal - min) / (max - min)) * 100

    case "MULTIPLE_CHOICE":
      // Robust Multiple Choice Scoring:
      // 1. Check if question metadata defines specific scores for options
      // 2. Check if the value itself is a number (%)
      // 3. Fallback to default heuristic (first option = 100%, others = 50%)

      if (question.options) {
        try {
          const opts = typeof question.options === "string"
            ? JSON.parse(question.options)
            : question.options;

          // Case 1: Options is an object mapping values to scores (0.0 to 1.0)
          if (typeof opts === "object" && !Array.isArray(opts)) {
            if (opts[answer.value] !== undefined) {
              const score = opts[answer.value];
              return typeof score === "number" ? score * 100 : 50;
            }
          }

          // Case 2: Options is an array of strings
          if (Array.isArray(opts)) {
            // Find if there's a score mapping in the array format (e.g. ["Yes:1.0", "Partially:0.5"])
            const matchingOpt = opts.find(o => typeof o === "string" && o.startsWith(`${answer.value}:`));
            if (matchingOpt) {
              const scorePart = matchingOpt.split(":")[1];
              const score = parseFloat(scorePart);
              if (!isNaN(score)) return score * 100;
            }

            // Fallback: First option is 100%, others are 0% unless it's a "Partial" match
            if (opts[0] === answer.value) return 100;
            if (answer.value.toLowerCase().includes("partial")) return 50;
            return 0;
          }
        } catch (e) {
          console.warn("Failed to parse options for scoring", e);
        }
      }

      // Check if value is numeric percentage (e.g. "80")
      const numericVal = parseInt(answer.value);
      if (!isNaN(numericVal) && numericVal >= 0 && numericVal <= 100) return numericVal;

      return 50;

    case "TEXT":
      // Enhanced Text Scoring for ISO documentation:
      // Looks for evidence of documentation and key compliance terms.
      const text = (answer.textValue || answer.value || "").toLowerCase().trim();
      if (text.length === 0) return 0;

      const keywords = [
        "policy", "process", "procedure", "record", "documented",
        "manual", "standard", "training", "audit", "management",
        "review", "objective", "risk", "control", "improvement"
      ];

      let keywordCount = 0;
      keywords.forEach(kw => {
        if (text.includes(kw)) keywordCount++;
      });

      let baseScore = 0;
      if (text.length < 20) baseScore = 10;
      else if (text.length < 100) baseScore = 40;
      else if (text.length < 300) baseScore = 70;
      else baseScore = 90;

      // Bonus for keywords (up to 20%)
      const bonus = Math.min(keywordCount * 5, 20);
      return Math.min(baseScore + bonus, 100);


    default:
      return 0
  }
}

/**
 * Calculate weighted score for a clause
 */
export function calculateClauseScore(
  clause: Clause,
  questions: Question[],
  answers: Map<string, Answer>
): ClauseScore {
  const questionScores: QuestionScore[] = []
  let totalWeightedScore = 0
  let totalWeight = 0
  let answeredCount = 0

  for (const question of questions) {
    const answer = answers.get(question.id)
    const questionScore = calculateQuestionScore(question, answer)
    const weightedQuestionScore = questionScore * question.weight

    questionScores.push({
      questionId: question.id,
      score: questionScore,
      maxScore: 100,
    })

    totalWeightedScore += weightedQuestionScore
    totalWeight += question.weight

    if (answer && answer.value) {
      answeredCount++
    }
  }

  // Calculate clause score (0-100)
  const clauseScore = totalWeight > 0 ? totalWeightedScore / totalWeight : 0

  return {
    clauseId: clause.id,
    clauseNumber: clause.number,
    clauseTitle: clause.title,
    score: Math.round(clauseScore * 100) / 100, // Round to 2 decimals
    weightedScore: clauseScore * clause.weight,
    weight: clause.weight,
    questionCount: questions.length,
    answeredCount,
    questionScores,
  }
}

/**
 * Calculate overall assessment score
 */
export function calculateAssessmentScore(
  clauses: Clause[],
  questionsByClause: Map<string, Question[]>,
  answers: Map<string, Answer>
): AssessmentScoreResult {
  const clauseScores: ClauseScore[] = []
  let totalQuestions = 0
  let answeredQuestions = 0

  for (const clause of clauses) {
    const questions = questionsByClause.get(clause.id) || []
    totalQuestions += questions.length

    const clauseScore = calculateClauseScore(clause, questions, answers)
    clauseScores.push(clauseScore)

    answeredQuestions += clauseScore.answeredCount
  }

  // Calculate overall weighted score
  const totalWeightedScore = clauseScores.reduce((sum, cs) => sum + cs.weightedScore, 0)
  const totalWeight = clauseScores.reduce((sum, cs) => sum + cs.weight, 0)
  const overallScore = totalWeight > 0 ? (totalWeightedScore / totalWeight) : 0

  // Determine maturity level
  const maturityLevel = getMaturityLevel(overallScore)
  const completionPercentage = totalQuestions > 0
    ? Math.round((answeredQuestions / totalQuestions) * 100)
    : 0

  return {
    overallScore: Math.round(overallScore * 100) / 100,
    maturityLevel,
    clauseScores,
    totalQuestions,
    answeredQuestions,
    completionPercentage,
  }
}

/**
 * Get maturity level based on score
 */
export function getMaturityLevel(score: number): string {
  if (score >= 90) return "Excellence"
  if (score >= 75) return "Defined"
  if (score >= 60) return "Managed"
  if (score >= 40) return "Initial"
  return "Ad-hoc"
}

/**
 * Identify strengths (high-scoring clauses)
 */
export function identifyStrengths(clauseScores: ClauseScore[], threshold: number = 75): ClauseScore[] {
  return clauseScores
    .filter(cs => cs.score >= threshold)
    .sort((a, b) => b.score - a.score)
}

/**
 * Identify gaps (low-scoring clauses)
 */
export function identifyGaps(clauseScores: ClauseScore[], threshold: number = 60): ClauseScore[] {
  return clauseScores
    .filter(cs => cs.score < threshold)
    .sort((a, b) => a.score - b.score)
}

/**
 * Generate recommendations based on gaps
 */
export interface Recommendation {
  clauseNumber: string
  clauseTitle: string
  currentScore: number
  priority: "High" | "Medium" | "Low"
  recommendation: string
}

export function generateRecommendations(
  clauseScores: ClauseScore[],
  gaps: ClauseScore[]
): Recommendation[] {
  const recommendations: Recommendation[] = []

  for (const gap of gaps) {
    let priority: "High" | "Medium" | "Low"
    if (gap.score < 40) priority = "High"
    else if (gap.score < 60) priority = "Medium"
    else priority = "Low"

    let recommendation = ""
    if (gap.score < 30) {
      recommendation = `Clause ${gap.clauseNumber} requires immediate attention. Consider implementing a comprehensive management system for ${gap.clauseTitle.toLowerCase()}.`
    } else if (gap.score < 50) {
      recommendation = `Clause ${gap.clauseNumber} needs significant improvement. Develop documented procedures and ensure consistent implementation of ${gap.clauseTitle.toLowerCase()}.`
    } else {
      recommendation = `Clause ${gap.clauseNumber} is partially compliant. Review current practices and identify areas for enhancement in ${gap.clauseTitle.toLowerCase()}.`
    }

    recommendations.push({
      clauseNumber: gap.clauseNumber,
      clauseTitle: gap.clauseTitle,
      currentScore: gap.score,
      priority,
      recommendation,
    })
  }

  return recommendations.sort((a, b) => {
    const priorityOrder = { High: 0, Medium: 1, Low: 2 }
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    }
    return a.currentScore - b.currentScore
  })
}

