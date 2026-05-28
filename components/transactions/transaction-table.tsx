'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, ChevronDown, Trash2, Check, Pencil } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils/formatting'
import type { Transaction } from '@/types/domain'

interface Props {
  categories: { id: string; name: string }[]
}

const TIME_RANGES = [
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
  { label: 'All Time', value: 'all' },
]

export default function TransactionTable({ categories }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState('month')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<Partial<Transaction>>({})

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ limit: '100', offset: '0' })

    if (range !== 'all') {
      const start = new Date()
      if (range === 'week') start.setDate(start.getDate() - 7)
      else if (range === 'month') start.setMonth(start.getMonth() - 1)
      else start.setFullYear(start.getFullYear() - 1)
      params.set('start_date', start.toISOString().split('T')[0])
    }
    if (search) params.set('merchant_search', search)
    if (categoryFilter) params.set('category_id', categoryFilter)

    const res = await fetch(`/api/transactions?${params}`)
    const json = await res.json()
    setTransactions(json.transactions ?? [])
    setTotal(json.total_count ?? 0)
    setLoading(false)
  }, [range, search, categoryFilter])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  async function saveEdit(id: string) {
    const res = await fetch(`/api/transactions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editValues),
    })
    if (res.ok) {
      setEditingId(null)
      fetchTransactions()
    }
  }

  async function archiveTransaction(id: string) {
    await fetch(`/api/transactions/${id}`, { method: 'DELETE' })
    fetchTransactions()
  }

  async function markReviewed(id: string) {
    await fetch(`/api/transactions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewed: true }),
    })
    fetchTransactions()
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex bg-[#111] border border-[#2a2a2a] rounded-lg overflow-hidden">
          {TIME_RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={`px-3 py-1.5 text-xs transition-colors ${
                range === r.value
                  ? 'bg-[#1d4ed8] text-white'
                  : 'text-[#888] hover:text-[#f5f5f5]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-[#111] border border-[#2a2a2a] rounded-lg px-3 py-1.5 flex-1 max-w-xs">
          <Search size={14} className="text-[#555]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search merchants…"
            className="bg-transparent text-sm text-[#f5f5f5] placeholder-[#555] outline-none w-full"
          />
        </div>

        <div className="relative">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="appearance-none bg-[#111] border border-[#2a2a2a] rounded-lg px-3 py-1.5 pr-7 text-sm text-[#888] outline-none"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <ChevronDown size={12} className="absolute right-2 top-2.5 text-[#555] pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a2a]">
                {['Date', 'Merchant', 'Category', 'Amount', 'Conf.', 'Status', ''].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs text-[#555] uppercase tracking-wide font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#555] text-sm">
                    Loading…
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#555] text-sm">
                    No transactions found
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-[#222] last:border-0 hover:bg-[#1f1f1f] transition-colors group"
                  >
                    <td className="px-4 py-3 text-[#888] text-xs whitespace-nowrap">
                      {formatDate(t.date)}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#f5f5f5]">
                      {editingId === t.id ? (
                        <input
                          value={editValues.merchant ?? t.merchant}
                          onChange={(e) => setEditValues({ ...editValues, merchant: e.target.value })}
                          className="bg-[#111] border border-[#1d4ed8] rounded px-2 py-0.5 text-sm text-[#f5f5f5] outline-none w-36"
                        />
                      ) : (
                        t.merchant
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editingId === t.id ? (
                        <select
                          value={editValues.categoryId ?? t.categoryId ?? ''}
                          onChange={(e) => setEditValues({ ...editValues, categoryId: e.target.value })}
                          className="bg-[#111] border border-[#1d4ed8] rounded px-2 py-0.5 text-xs text-[#888] outline-none"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-[#888] bg-[#222] px-2 py-0.5 rounded">
                          {t.category}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#f5f5f5] tabular-nums">
                      {formatCurrency(t.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs ${t.confidenceScore >= 0.85 ? 'text-[#22c55e]' : 'text-[#f59e0b]'}`}>
                        {(t.confidenceScore * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {t.reviewed ? (
                        <span className="text-xs text-[#22c55e]">Reviewed</span>
                      ) : (
                        <span className="text-xs text-[#f59e0b]">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {editingId === t.id ? (
                          <button
                            onClick={() => saveEdit(t.id)}
                            className="p-1 text-[#22c55e] hover:bg-[#22c55e]/10 rounded"
                          >
                            <Check size={14} />
                          </button>
                        ) : (
                          <>
                            {!t.reviewed && (
                              <button
                                onClick={() => markReviewed(t.id)}
                                className="p-1 text-[#888] hover:text-[#22c55e] hover:bg-[#22c55e]/10 rounded"
                                title="Mark reviewed"
                              >
                                <Check size={14} />
                              </button>
                            )}
                            <button
                              onClick={() => { setEditingId(t.id); setEditValues({}) }}
                              className="p-1 text-[#888] hover:text-[#3b82f6] hover:bg-[#1d4ed8]/10 rounded"
                              title="Edit"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => archiveTransaction(t.id)}
                              className="p-1 text-[#888] hover:text-[#ef4444] hover:bg-[#dc2626]/10 rounded"
                              title="Archive"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-[#222] flex items-center justify-between">
          <p className="text-xs text-[#555]">
            {transactions.length} of {total} transactions
          </p>
        </div>
      </div>
    </div>
  )
}
