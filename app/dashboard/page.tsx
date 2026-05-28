import { createClient } from '@/lib/supabase/server'
import StatsSummary from '@/components/dashboard/stats-summary'
import ChartsGrid from '@/components/dashboard/charts-grid'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Fetch summary data server-side for initial render
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]

  const { data: transactions } = await supabase
    .from('transactions')
    .select('id, amount, date, categories(name), merchants(name)')
    .gte('date', monthStart)
    .is('archived_at', null)
    .order('date', { ascending: false })

  const { data: reviewPending } = await supabase
    .from('review_queue')
    .select('id')
    .eq('status', 'pending')

  const rows = transactions ?? []
  const totalSpent = rows.reduce((sum, t) => sum + t.amount, 0)

  const byCategory: Record<string, number> = {}
  for (const t of rows) {
    const cat = (t.categories as unknown as { name: string } | null)?.name ?? 'Other'
    byCategory[cat] = (byCategory[cat] ?? 0) + t.amount
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#f5f5f5]">Overview</h1>
        <p className="text-sm text-[#888] mt-0.5">This month</p>
      </div>

      <StatsSummary
        totalSpent={totalSpent}
        transactionCount={rows.length}
        pendingReview={reviewPending?.length ?? 0}
        topCategory={Object.entries(byCategory).sort(([, a], [, b]) => b - a)[0]?.[0] ?? '—'}
      />

      <ChartsGrid byCategory={byCategory} transactions={rows.map(t => ({
        date: t.date,
        amount: t.amount,
        category: (t.categories as unknown as { name: string } | null)?.name ?? 'Other',
        merchant: (t.merchants as unknown as { name: string } | null)?.name ?? 'Unknown',
      }))} />
    </div>
  )
}
