import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const search = request.nextUrl.searchParams.get('search') ?? ''
  const limit = Math.min(parseInt(request.nextUrl.searchParams.get('limit') ?? '20'), 100)

  let query = supabase
    .from('merchants')
    .select('id, name, aliases, category_id, categories(name)')
    .eq('user_id', user.id)
    .order('name')
    .limit(limit)

  if (search) query = query.ilike('name', `%${search}%`)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Get transaction counts per merchant
  const { data: counts } = await supabase
    .from('transactions')
    .select('merchant_id')
    .eq('user_id', user.id)
    .is('archived_at', null)

  const countMap: Record<string, number> = {}
  for (const row of counts ?? []) {
    if (row.merchant_id) countMap[row.merchant_id] = (countMap[row.merchant_id] ?? 0) + 1
  }

  const merchants = (data ?? []).map((m) => ({
    id: m.id,
    name: m.name,
    aliases: m.aliases,
    categoryId: m.category_id,
    category: (m.categories as unknown as { name: string } | null)?.name ?? null,
    transactionCount: countMap[m.id] ?? 0,
  }))

  return NextResponse.json({ merchants })
}
