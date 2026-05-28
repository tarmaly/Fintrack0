import type { ExtractionResult } from '@/types/domain'

export const CONFIDENCE_THRESHOLD = 0.85

// Recalculate confidence based on field completeness, overriding Claude's self-reported score
// when key fields are missing. Claude's score is used as a base but capped if required fields absent.
export function scoreConfidence(extraction: ExtractionResult): number {
  let score = extraction.confidence

  // Hard cap if required fields are missing
  if (!extraction.merchant || extraction.merchant === 'Unknown') score = Math.min(score, 0.5)
  if (!extraction.amount || extraction.amount <= 0) score = Math.min(score, 0.4)
  if (!extraction.date) score = Math.min(score, 0.6)

  // Boost slightly for each optional field present
  if (extraction.card_last_four) score = Math.min(1.0, score + 0.02)
  if (extraction.account) score = Math.min(1.0, score + 0.02)
  if (extraction.time) score = Math.min(1.0, score + 0.01)

  return Math.round(score * 100) / 100
}

export function needsReview(score: number): boolean {
  return score < CONFIDENCE_THRESHOLD
}
