import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('categories')
    .select('id, name, color, is_system')
    .eq('user_id', user.id)
    .order('name')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Get transaction counts per category
  const { data: counts } = await supabase
    .from('transactions')
    .select('category_id')
    .eq('user_id', user.id)
    .is('archived_at', null)

  const countMap: Record<string, number> = {}
  for (const row of counts ?? []) {
    if (row.category_id) countMap[row.category_id] = (countMap[row.category_id] ?? 0) + 1
  }

  const categories = (data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    isSystem: c.is_system,
    transactionCount: countMap[c.id] ?? 0,
  }))

  return NextResponse.json({ categories })
}
