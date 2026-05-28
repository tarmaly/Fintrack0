import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Anthropic from '@anthropic-ai/sdk'
import { SUMMARY_SYSTEM_PROMPT } from '@/lib/claude/prompts'
import { formatCurrency } from '@/lib/utils/formatting'

const claude = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const range = (request.nextUrl.searchParams.get('range') ?? 'week') as 'week' | 'month' | 'year'

  const startDate = getStartDate(range)

  const { data: rows, error } = await supabase
    .from('transactions')
    .select('amount, categories(name)')
    .eq('user_id', user.id)
    .gte('date', startDate)
    .is('archived_at', null)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const totalSpent = (rows ?? []).reduce((sum, r) => sum + r.amount, 0)

  const byCategory: Record<string, number> = {}
  for (const r of rows ?? []) {
    const cat = (r.categories as unknown as { name: string } | null)?.name ?? 'Other'
    byCategory[cat] = (byCategory[cat] ?? 0) + r.amount
  }

  const sorted = Object.entries(byCategory).sort(([, a], [, b]) => b - a)
  const top3 = sorted.slice(0, 3)

  const summaryInput = `Total spent ${range === 'week' ? 'this week' : range === 'month' ? 'this month' : 'this year'}: ${formatCurrency(totalSpent)}. Transactions: ${rows?.length ?? 0}. Top categories: ${top3.map(([k, v]) => `${k} ${formatCurrency(v)}`).join(', ')}.`

  const response = await claude.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 200,
    system: SUMMARY_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: summaryInput }],
  })

  const summary = response.content[0].type === 'text' ? response.content[0].text : summaryInput

  return NextResponse.json({
    summary,
    total_spent: totalSpent,
    by_category: byCategory,
    transactions_count: rows?.length ?? 0,
  })
}

function getStartDate(range: 'week' | 'month' | 'year'): string {
  const d = new Date()
  if (range === 'week') d.setDate(d.getDate() - 7)
  else if (range === 'month') d.setMonth(d.getMonth() - 1)
  else d.setFullYear(d.getFullYear() - 1)
  return d.toISOString().split('T')[0]
}
