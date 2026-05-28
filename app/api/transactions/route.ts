import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { TransactionQuerySchema } from '@/lib/validators/transaction'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const params = Object.fromEntries(request.nextUrl.searchParams)
  const parsed = TransactionQuerySchema.safeParse(params)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })

  const { start_date, end_date, category_id, merchant_search, min_amount, max_amount, limit, offset } = parsed.data

  let query = supabase
    .from('transactions')
    .select(`
      id, amount, date, time, card_last_four, account, raw_text,
      confidence_score, reviewed, archived_at, created_at, updated_at,
      merchants(id, name),
      categories(id, name)
    `, { count: 'exact' })
    .eq('user_id', user.id)
    .is('archived_at', null)
    .order('date', { ascending: false })
    .range(offset, offset + limit - 1)

  if (start_date) query = query.gte('date', start_date)
  if (end_date) query = query.lte('date', end_date)
  if (category_id) query = query.eq('category_id', category_id)
  if (min_amount) query = query.gte('amount', min_amount)
  if (max_amount) query = query.lte('amount', max_amount)

  const { data, error, count } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Filter by merchant name search (done post-query since it's a join field)
  let rows = data ?? []
  if (merchant_search) {
    const term = merchant_search.toLowerCase()
    rows = rows.filter((t) =>
      (t.merchants as unknown as { name: string } | null)?.name.toLowerCase().includes(term)
    )
  }

  const transactions = rows.map((t) => ({
    id: t.id,
    merchant: (t.merchants as unknown as { name: string } | null)?.name ?? 'Unknown',
    merchantId: (t.merchants as unknown as { id: string } | null)?.id ?? null,
    category: (t.categories as unknown as { name: string } | null)?.name ?? 'Other',
    categoryId: (t.categories as unknown as { id: string } | null)?.id ?? null,
    amount: t.amount,
    date: t.date,
    time: t.time,
    cardLastFour: t.card_last_four,
    account: t.account,
    rawText: t.raw_text,
    confidenceScore: t.confidence_score,
    reviewed: t.reviewed,
    archivedAt: t.archived_at,
    createdAt: t.created_at,
    updatedAt: t.updated_at,
  }))

  return NextResponse.json({
    transactions,
    total_count: count ?? 0,
    page: Math.floor(offset / limit) + 1,
  })
}
