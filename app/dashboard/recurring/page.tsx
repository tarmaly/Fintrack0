import { createClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate } from '@/lib/utils/formatting'

export default async function RecurringPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('recurring_payments')
    .select('*, merchants(name)')
    .eq('is_active', true)
    .order('next_due_date')

  const rows = data ?? []

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-[#f5f5f5]">Recurring</h1>
        <p className="text-sm text-[#888] mt-0.5">{rows.length} active subscriptions detected</p>
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden">
        {rows.length === 0 ? (
          <div className="px-4 py-10 text-center text-[#555] text-sm">
            No recurring charges detected yet. Add more transactions to enable detection.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a2a]">
                {['Merchant', 'Amount', 'Frequency', 'Next Due', 'Occurrences', 'Confidence'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs text-[#555] uppercase tracking-wide font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-[#222] last:border-0 hover:bg-[#1f1f1f] transition-colors">
                  <td className="px-4 py-3 font-medium text-[#f5f5f5]">
                    {(r.merchants as unknown as { name: string } | null)?.name ?? 'Unknown'}
                  </td>
                  <td className="px-4 py-3 text-[#f5f5f5] tabular-nums">{formatCurrency(r.amount)}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[#888] bg-[#222] px-2 py-0.5 rounded capitalize">
                      {r.frequency}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#888] text-xs">{formatDate(r.next_due_date)}</td>
                  <td className="px-4 py-3 text-[#888]">{r.occurrence_count}×</td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[#22c55e]">{(r.confidence * 100).toFixed(0)}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
