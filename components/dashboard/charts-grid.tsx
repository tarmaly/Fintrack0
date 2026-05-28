'use client'

import CategoryDonut from '@/components/charts/category-donut'
import SpendingTrend from '@/components/charts/spending-trend'
import TopMerchants from '@/components/charts/top-merchants'

interface Props {
  byCategory: Record<string, number>
  transactions: { date: string; amount: number; category: string; merchant: string }[]
}

export default function ChartsGrid({ byCategory, transactions }: Props) {
  // Build daily spend series
  const dailyMap: Record<string, number> = {}
  for (const t of transactions) {
    dailyMap[t.date] = (dailyMap[t.date] ?? 0) + t.amount
  }
  const trendData = Object.entries(dailyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date, amount }))

  // Top merchants
  const merchantMap: Record<string, number> = {}
  for (const t of transactions) {
    merchantMap[t.merchant] = (merchantMap[t.merchant] ?? 0) + t.amount
  }
  const topMerchants = Object.entries(merchantMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([name, amount]) => ({ name, amount }))

  const donutData = Object.entries(byCategory).map(([name, value]) => ({ name, value }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
        <p className="text-xs text-[#888] uppercase tracking-wide mb-4">Daily Spend</p>
        <SpendingTrend data={trendData} />
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
        <p className="text-xs text-[#888] uppercase tracking-wide mb-4">By Category</p>
        <CategoryDonut data={donutData} />
      </div>

      <div className="lg:col-span-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4">
        <p className="text-xs text-[#888] uppercase tracking-wide mb-4">Top Merchants</p>
        <TopMerchants data={topMerchants} />
      </div>
    </div>
  )
}
