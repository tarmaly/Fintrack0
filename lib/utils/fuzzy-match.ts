// Normalize merchant name for comparison
export function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '').trim()
}

// Simple Levenshtein distance for fuzzy merchant matching
function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  )
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    }
  }
  return dp[m][n]
}

export function fuzzyMatch(query: string, candidates: string[]): string | null {
  const normalizedQuery = normalizeName(query)
  let bestMatch: string | null = null
  let bestScore = Infinity

  for (const candidate of candidates) {
    const normalized = normalizeName(candidate)
    if (normalized === normalizedQuery) return candidate // exact match

    const dist = levenshtein(normalizedQuery, normalized)
    const threshold = Math.floor(normalizedQuery.length * 0.3) // 30% edit distance tolerance
    if (dist < bestScore && dist <= threshold) {
      bestScore = dist
      bestMatch = candidate
    }
  }

  return bestMatch
}
