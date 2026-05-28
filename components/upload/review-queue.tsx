'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils/formatting'
import type { ExtractionResult } from '@/types/domain'

interface ReviewItem {
  id: string
  extracted_json: ExtractionResult
  reason: string
  created_at: string
  upload_history: { raw_input: string } | null
}

export default function ReviewQueue({ items }: { items: ReviewItem[] }) {
  const router = useRouter()
  const [processing, setProcessing] = useState<string | null>(null)

  async function approve(item: ReviewItem) {
    setProcessing(item.id)
    // Insert as transaction then resolve the queue item
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: item.upload_history?.raw_input ?? item.extracted_json.raw_text,
        input_type: 'text',
      }),
    })
    if (res.ok) {
      await resolveQueueItem(item.id, 'approved')
      router.refresh()
    }
    setProcessing(null)
  }

  async function reject(id: string) {
    setProcessing(id)
    await resolveQueueItem(id, 'rejected')
    router.refresh()
    setProcessing(null)
  }

  async function resolveQueueItem(id: string, status: 'approved' | 'rejected') {
    await fetch(`/api/review/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
  }

  if (!items.length) {
    return (
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-10 text-center text-[#555] text-sm">
        No pending items — queue is clear.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const ext = item.extracted_json
        return (
          <div
            key={item.id}
            className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 flex items-start gap-4"
          >
            <AlertCircle size={18} className="text-[#f59e0b] mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-[#f5f5f5]">{ext.merchant}</span>
                <span className="text-[#f5f5f5] tabular-nums">{formatCurrency(Math.round(ext.amount * 100))}</span>
                <span className="text-xs text-[#888]">{ext.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#f59e0b] bg-[#f59e0b]/10 px-2 py-0.5 rounded capitalize">
                  {item.reason.replace('_', ' ')}
                </span>
                <span className="text-xs text-[#555]">
                  Confidence: {(ext.confidence * 100).toFixed(0)}%
                </span>
              </div>
              {ext.raw_text && (
                <p className="mt-2 text-xs text-[#555] truncate">{ext.raw_text}</p>
              )}
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => reject(item.id)}
                disabled={processing === item.id}
                className="p-1.5 text-[#888] hover:text-[#ef4444] hover:bg-[#dc2626]/10 rounded-lg transition-colors"
                title="Reject"
              >
                <XCircle size={18} />
              </button>
              <button
                onClick={() => approve(item)}
                disabled={processing === item.id}
                className="p-1.5 text-[#888] hover:text-[#22c55e] hover:bg-[#22c55e]/10 rounded-lg transition-colors"
                title="Approve"
              >
                <CheckCircle size={18} />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
