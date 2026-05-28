import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('recurring_payments')
    .select('*, merchants(name)')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('next_due_date')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const recurring = (data ?? []).map((r) => ({
    id: r.id,
    merchantId: r.merchant_id,
    merchant: (r.merchants as unknown as { name: string } | null)?.name ?? 'Unknown',
    amount: r.amount,
    frequency: r.frequency,
    nextDueDate: r.next_due_date,
    lastOccurrence: r.last_occurrence,
    occurrenceCount: r.occurrence_count,
    confidence: r.confidence,
    isActive: r.is_active,
  }))

  return NextResponse.json({ recurring })
}
