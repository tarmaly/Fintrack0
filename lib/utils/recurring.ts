// Detect recurring frequency from a list of dates (ISO strings, sorted ascending)
export function detectFrequency(dates: string[]): {
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annual' | null
  confidence: number
} {
  if (dates.length < 2) return { frequency: null, confidence: 0 }

  const timestamps = dates.map((d) => new Date(d).getTime())
  const intervals: number[] = []
  for (let i = 1; i < timestamps.length; i++) {
    intervals.push((timestamps[i] - timestamps[i - 1]) / (1000 * 60 * 60 * 24)) // days
  }

  const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
  const variance = intervals.reduce((sum, v) => sum + Math.pow(v - avgInterval, 2), 0) / intervals.length
  const stdDev = Math.sqrt(variance)

  // Coefficient of variation — low = consistent cadence
  const cv = stdDev / avgInterval

  const TOLERANCE = 0.25 // 25% variance allowed
  let frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annual' | null = null

  if (Math.abs(avgInterval - 7) / 7 < TOLERANCE) frequency = 'weekly'
  else if (Math.abs(avgInterval - 14) / 14 < TOLERANCE) frequency = 'biweekly'
  else if (Math.abs(avgInterval - 30) / 30 < TOLERANCE) frequency = 'monthly'
  else if (Math.abs(avgInterval - 91) / 91 < TOLERANCE) frequency = 'quarterly'
  else if (Math.abs(avgInterval - 365) / 365 < TOLERANCE) frequency = 'annual'

  const confidence = frequency ? Math.max(0, 1 - cv) : 0

  return { frequency, confidence: Math.round(confidence * 100) / 100 }
}

export function nextOccurrence(lastDate: string, frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annual'): string {
  const date = new Date(lastDate)
  switch (frequency) {
    case 'weekly': date.setDate(date.getDate() + 7); break
    case 'biweekly': date.setDate(date.getDate() + 14); break
    case 'monthly': date.setMonth(date.getMonth() + 1); break
    case 'quarterly': date.setMonth(date.getMonth() + 3); break
    case 'annual': date.setFullYear(date.getFullYear() + 1); break
  }
  return date.toISOString().split('T')[0]
}
