import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const DUPLICATE_WINDOW_HOURS = 24

// Returns true if a matching transaction exists within the 24h window
export async function isDuplicate(
  supabase: SupabaseClient<Database>,
  userId: string,
  merchantId: string,
  amountCents: number,
  date: string
): Promise<boolean> {
  const windowStart = new Date(date)
  windowStart.setHours(windowStart.getHours() - DUPLICATE_WINDOW_HOURS)

  const { data } = await supabase
    .from('transactions')
    .select('id')
    .eq('user_id', userId)
    .eq('merchant_id', merchantId)
    .eq('amount', amountCents)
    .gte('date', windowStart.toISOString().split('T')[0])
    .lte('date', date)
    .is('archived_at', null)
    .limit(1)

  return (data?.length ?? 0) > 0
}
