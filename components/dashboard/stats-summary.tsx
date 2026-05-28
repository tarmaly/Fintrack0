import { formatCurrency } from '@/lib/utils/formatting'

interface Props {
  totalSpent: number
  transactionCount: number
  pendingReview: number
  topCategory: string
}

export default function StatsSummary({ totalSpent, transactionCount, pendingReview, topCategory }: Props) {
  const stats = [
    { label: 'Spent This Month', value: formatCurrency(totalSpent), accent: false },
    { label: 'Transactions', value: transactionCount.toString(), accent: false },
    { label: 'Top Category', value: topCategory, accent: false },
    {
      label: 'Pending Review',
      value: pendingReview.toString(),
      accent: pendingReview > 0,
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4"
        >
          <p className="text-xs text-[#888] uppercase tracking-wide">{s.label}</p>
          <p className={`text-2xl font-semibold mt-1 ${s.accent ? 'text-[#f59e0b]' : 'text-[#f5f5f5]'}`}>
            {s.value}
          </p>
        </div>
      ))}
    </div>
  )
}
