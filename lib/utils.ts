import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount / 100) // Convert cents to dollars
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date))
}

export function calculateCompliancePercentage(scores: { clauseScore: number; clauseWeight: number }[]): number {
  if (scores.length === 0) return 0
  
  const totalWeightedScore = scores.reduce((sum, { clauseScore, clauseWeight }) => sum + clauseScore * clauseWeight, 0)
  const totalWeight = scores.reduce((sum, { clauseWeight }) => sum + clauseWeight, 0)
  
  return totalWeight > 0 ? Math.round((totalWeightedScore / totalWeight) * 100) : 0
}

export function getMaturityLevel(percentage: number): string {
  if (percentage >= 90) return "Excellence"
  if (percentage >= 75) return "Defined"
  if (percentage >= 60) return "Managed"
  if (percentage >= 40) return "Initial"
  return "Ad-hoc"
}


