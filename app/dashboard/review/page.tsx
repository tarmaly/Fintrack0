import { createClient } from '@/lib/supabase/server'
import ReviewQueue from '@/components/upload/review-queue'
import type { ExtractionResult } from '@/types/domain'

export default async function ReviewPage() {
  const supabase = await createClient()

  const { data, count } = await supabase
    .from('review_queue')
    .select('*, upload_history(raw_input)', { count: 'exact' })
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  const items = (data ?? []).map((item) => ({
    ...item,
    extracted_json: item.extracted_json as unknown as ExtractionResult,
    upload_history: item.upload_history as unknown as { raw_input: string } | null,
  }))

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-[#f5f5f5]">Review Queue</h1>
        <p className="text-sm text-[#888] mt-0.5">{count ?? 0} pending items</p>
      </div>
      <ReviewQueue items={items} />
    </div>
  )
}
