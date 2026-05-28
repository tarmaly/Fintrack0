// Cents to formatted dollar string: 4599 → "$45.99"
export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100)
}

// Dollars float to cents integer: 45.99 → 4599
export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100)
}

// Cents to dollars float: 4599 → 45.99
export function centsToDollars(cents: number): number {
  return cents / 100
}

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(new Date(year, month - 1, day))
}

export function formatDateShort(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
    .format(new Date(year, month - 1, day))
}
