import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { UpdateTransactionSchema } from '@/lib/validators/transaction'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = UpdateTransactionSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
  const { merchant, amount, category_id, date, time, reviewed } = parsed.data

  if (amount !== undefined) updates.amount = amount
  if (category_id !== undefined) updates.category_id = category_id
  if (date !== undefined) updates.date = date
  if (time !== undefined) updates.time = time
  if (reviewed !== undefined) updates.reviewed = reviewed

  // If merchant name provided, resolve or create merchant record
  if (merchant !== undefined) {
    const { data: existing } = await supabase
      .from('merchants')
      .select('id')
      .eq('user_id', user.id)
      .eq('name', merchant)
      .single()

    if (existing) {
      updates.merchant_id = existing.id
    } else {
      const { data: newM } = await supabase
        .from('merchants')
        .insert({ user_id: user.id, name: merchant, aliases: [] })
        .select('id')
        .single()
      updates.merchant_id = newM!.id
    }
  }

  const { data, error } = await supabase
    .from('transactions')
    .update(updates as never)
    .eq('id', id)
    .eq('user_id', user.id)
    .select(`
      id, amount, date, time, card_last_four, account, raw_text,
      confidence_score, reviewed, archived_at, created_at, updated_at,
      merchants(id, name), categories(id, name)
    `)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json(data)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const archived_at = new Date().toISOString()

  const { error } = await supabase
    .from('transactions')
    .update({ archived_at, updated_at: archived_at })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ id, archived_at })
}
